import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

type Delegate = {
  update: (args: { where: { id: string }; data: { order: number } }) => Prisma.PrismaPromise<unknown>;
};

export async function swapWithNeighbor(
  delegate: Delegate,
  rows: { id: string; order: number }[],
  id: string,
  direction: string,
) {
  const index = rows.findIndex((r) => r.id === id);
  const current = rows[index];
  const neighbor = rows[direction === "up" ? index - 1 : index + 1];
  if (!current || !neighbor) throw new Error("Nothing to swap with");

  await prisma.$transaction([
    delegate.update({ where: { id: current.id }, data: { order: neighbor.order } }),
    delegate.update({ where: { id: neighbor.id }, data: { order: current.order } }),
  ]);
}
