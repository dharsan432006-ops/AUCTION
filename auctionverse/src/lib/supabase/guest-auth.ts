import { prisma } from "@/lib/prisma";

export async function resolveGuestUser(guestId: string) {
  let session = await prisma.guestSession.findUnique({
    where: { id: guestId },
    include: { user: true },
  });

  if (!session || session.expiresAt < new Date()) {
    const user = await prisma.user.create({
      data: {
        name: `Guest-${guestId.slice(0, 8)}`,
      },
    });

    session = await prisma.guestSession.create({
      data: {
        id: guestId,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
      include: { user: true },
    });
  }

  return session.user;
}
