import { create } from "zustand";

interface AuctionState {
  auctionId: string | null;
  status: string;
  currentPlayerId: string | null;
  currentPlayerName: string | null;
  currentBid: number;
  currentTeamId: string | null;
  timerEndsAt: string | null;
  round: number;
  players: AuctionPlayerState[];
  bids: BidState[];
  events: EventState[];

  setAuction: (auction: Partial<AuctionState>) => void;
  setStatus: (status: string) => void;
  setCurrentPlayer: (playerId: string, playerName: string, basePrice: number) => void;
  setBid: (amount: number, teamId: string, teamName: string) => void;
  addPlayer: (player: AuctionPlayerState) => void;
  markSold: (playerId: string, teamId: string, amount: number) => void;
  markUnsold: (playerId: string) => void;
  setTimer: (endsAt: string) => void;
  reset: () => void;
}

interface AuctionPlayerState {
  id: string;
  playerId: string;
  playerName: string;
  role: string;
  nationality: string;
  basePrice: number;
  status: string;
  soldToId: string | null;
  soldPrice: number | null;
}

interface BidState {
  id: string;
  teamId: string;
  teamName: string;
  amount: number;
  createdAt: string;
}

interface EventState {
  id: string;
  type: string;
  data: any;
  createdAt: string;
}

const initialState = {
  auctionId: null,
  status: "pending",
  currentPlayerId: null,
  currentPlayerName: null,
  currentBid: 0,
  currentTeamId: null,
  timerEndsAt: null,
  round: 1,
  players: [],
  bids: [],
  events: [],
};

export const useAuctionStore = create<AuctionState>((set) => ({
  ...initialState,

  setAuction: (auction) => set((state) => ({ ...state, ...auction })),

  setStatus: (status) => set({ status }),

  setCurrentPlayer: (playerId, playerName, basePrice) =>
    set({
      currentPlayerId: playerId,
      currentPlayerName: playerName,
      currentBid: basePrice,
      currentTeamId: null,
      timerEndsAt: new Date(Date.now() + 30000).toISOString(),
    }),

  setBid: (amount, teamId, teamName) =>
    set({
      currentBid: amount,
      currentTeamId: teamId,
      timerEndsAt: new Date(Date.now() + 30000).toISOString(),
    }),

  addPlayer: (player) =>
    set((state) => ({ players: [...state.players, player] })),

  markSold: (playerId, teamId, amount) =>
    set((state) => ({
      players: state.players.map((p) =>
        p.playerId === playerId
          ? { ...p, status: "sold", soldToId: teamId, soldPrice: amount }
          : p
      ),
      currentPlayerId: null,
      currentPlayerName: null,
      currentBid: 0,
      currentTeamId: null,
    })),

  markUnsold: (playerId) =>
    set((state) => ({
      players: state.players.map((p) =>
        p.playerId === playerId ? { ...p, status: "unsold" } : p
      ),
      currentPlayerId: null,
      currentPlayerName: null,
      currentBid: 0,
      currentTeamId: null,
    })),

  setTimer: (endsAt) => set({ timerEndsAt: endsAt }),

  reset: () => set(initialState),
}));
