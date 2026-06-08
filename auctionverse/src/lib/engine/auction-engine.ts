import { prisma } from "@/lib/prisma";
import { PlaceBidInput, SellPlayerInput, UnsoldPlayerInput } from "@/lib/validations/auction";

export class AuctionEngine {
  async validateBid(input: PlaceBidInput) {
    const auction = await prisma.auction.findUnique({
      where: { id: input.auctionId },
      include: {
        room: {
          include: {
            participants: true,
          },
        },
        bids: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    if (!auction) throw new Error("Auction not found");
    if (auction.status !== "active") throw new Error("Auction is not active");
    if (auction.currentPlayerId !== input.playerId) throw new Error("Player is not up for auction");

    const lastBid = auction.bids[0];
    if (lastBid && input.amount <= lastBid.amount) {
      throw new Error("Bid must be higher than current bid");
    }
    if (lastBid && input.amount < lastBid.amount + auction.room.bidIncrement) {
      throw new Error(`Minimum bid increment is ${auction.room.bidIncrement}`);
    }

    const participant = await prisma.roomParticipant.findFirst({
      where: { roomId: auction.roomId, userId: input.teamId },
    });
    if (!participant) throw new Error("Team is not in this room");

    return { valid: true, auction, participant };
  }

  async placeBid(input: PlaceBidInput) {
    const { valid, auction } = await this.validateBid(input);
    if (!valid) throw new Error("Invalid bid");

    const bid = await prisma.$transaction(async (tx) => {
      const currentPlayer = await tx.auctionPlayer.findFirst({
        where: { auctionId: input.auctionId, playerId: input.playerId, status: "active" },
      });
      if (!currentPlayer) throw new Error("Player is not available");

      const newBid = await tx.bid.create({
        data: {
          auctionId: input.auctionId,
          playerId: input.playerId,
          teamId: input.teamId,
          teamName: input.teamName,
          amount: input.amount,
          userId: input.teamId,
        },
      });

      await tx.auction.update({
        where: { id: input.auctionId },
        data: {
          currentBid: input.amount,
          currentTeamId: input.teamId,
        },
      });

      await tx.auctionEvent.create({
        data: {
          auctionId: input.auctionId,
          type: "bid_placed",
          data: {
            playerId: input.playerId,
            teamId: input.teamId,
            amount: input.amount,
          },
        },
      });

      return newBid;
    });

    return bid;
  }

  async sellPlayer(input: SellPlayerInput) {
    const result = await prisma.$transaction(async (tx) => {
      const auctionPlayer = await tx.auctionPlayer.findFirst({
        where: { auctionId: input.auctionId, playerId: input.playerId, status: "active" },
      });
      if (!auctionPlayer) throw new Error("Player not found in auction");

      const updated = await tx.auctionPlayer.update({
        where: { id: auctionPlayer.id },
        data: {
          status: "sold",
          soldToId: input.teamId,
          soldPrice: input.amount,
        },
      });

      await tx.auctionEvent.create({
        data: {
          auctionId: input.auctionId,
          type: "player_sold",
          data: {
            playerId: input.playerId,
            teamId: input.teamId,
            amount: input.amount,
          },
        },
      });

      return updated;
    });

    return result;
  }

  async markUnsold(input: UnsoldPlayerInput) {
    const result = await prisma.$transaction(async (tx) => {
      const auctionPlayer = await tx.auctionPlayer.findFirst({
        where: { auctionId: input.auctionId, playerId: input.playerId, status: "active" },
      });
      if (!auctionPlayer) throw new Error("Player not found in auction");

      const updated = await tx.auctionPlayer.update({
        where: { id: auctionPlayer.id },
        data: { status: "unsold" },
      });

      await tx.auctionEvent.create({
        data: {
          auctionId: input.auctionId,
          type: "player_unsold",
          data: { playerId: input.playerId },
        },
      });

      return updated;
    });

    return result;
  }

  async nextPlayer(auctionId: string) {
    const result = await prisma.$transaction(async (tx) => {
      const auction = await tx.auction.findUnique({
        where: { id: auctionId },
        include: {
          players: {
            where: { status: "pending" },
            orderBy: { order: "asc" },
            take: 1,
          },
        },
      });

      if (!auction) throw new Error("Auction not found");
      if (auction.players.length === 0) {
        await tx.auction.update({
          where: { id: auctionId },
          data: { status: "completed", currentPlayerId: null, currentBid: 0, currentTeamId: null },
        });
        return { completed: true };
      }

      const next = auction.players[0];
      await tx.auction.update({
        where: { id: auctionId },
        data: {
          currentPlayerId: next.playerId,
          currentBid: next.basePrice,
          currentTeamId: null,
          timerEndsAt: new Date(Date.now() + 30000),
        },
      });

      await tx.auctionEvent.create({
        data: {
          auctionId,
          type: "player_next",
          data: { playerId: next.playerId, basePrice: next.basePrice },
        },
      });

      return { completed: false, player: next };
    });

    return result;
  }

  async pauseAuction(auctionId: string) {
    return prisma.auction.update({
      where: { id: auctionId },
      data: { status: "paused" },
    });
  }

  async resumeAuction(auctionId: string) {
    return prisma.auction.update({
      where: { id: auctionId },
      data: { status: "active", timerEndsAt: new Date(Date.now() + 30000) },
    });
  }

  async getAuctionStats(auctionId: string) {
    const auction = await prisma.auction.findUnique({
      where: { id: auctionId },
      include: {
        players: true,
        bids: true,
        room: {
          include: { participants: true },
        },
      },
    });

    if (!auction) throw new Error("Auction not found");

    const soldPlayers = auction.players.filter((p) => p.status === "sold");
    const unsoldPlayers = auction.players.filter((p) => p.status === "unsold");
    const pendingPlayers = auction.players.filter((p) => p.status === "pending");
    const totalSpent = soldPlayers.reduce((sum, p) => sum + (p.soldPrice || 0), 0);

    return {
      totalPlayers: auction.players.length,
      soldPlayers: soldPlayers.length,
      unsoldPlayers: unsoldPlayers.length,
      pendingPlayers: pendingPlayers.length,
      totalBids: auction.bids.length,
      totalSpent,
      averagePrice: soldPlayers.length > 0 ? Math.round(totalSpent / soldPlayers.length) : 0,
      highestBid: Math.max(...soldPlayers.map((p) => p.soldPrice || 0), 0),
    };
  }
}

export const auctionEngine = new AuctionEngine();
