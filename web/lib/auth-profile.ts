import "server-only";

import { prisma } from "@/lib/prisma";

export async function syncAuthProfile(authUserId: string, email: string, name: string) {
  const byAuthId = await prisma.user.findUnique({ where: { authUserId } });
  if (byAuthId) {
    return prisma.user.update({
      where: { id: byAuthId.id },
      data: { email, name },
      select: { id: true, name: true, email: true },
    });
  }

  const legacyProfile = await prisma.user.findUnique({ where: { email } });
  if (legacyProfile) {
    return prisma.user.update({
      where: { id: legacyProfile.id },
      data: { authUserId, name },
      select: { id: true, name: true, email: true },
    });
  }

  return prisma.user.create({
    data: { authUserId, email, name },
    select: { id: true, name: true, email: true },
  });
}
