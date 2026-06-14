"use server";

import prismadb from "@/lib/prismadb";
import { Resell } from "@/lib/generated/prisma";
import { resellFormClient } from "@/lib/data";

export const createResell = async (
  data: resellFormClient
): Promise<Resell | null> => {
  const resell = await prismadb.resell.create({
    data,
  });

  return resell;
};
