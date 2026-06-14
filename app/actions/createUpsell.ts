'use server';

import prismadb from '@/lib/prismadb';
import { Upsell } from '@/lib/generated/prisma';
import { upsellFormClient } from '@/lib/data';

export const createUpsell = async (
  data: upsellFormClient
): Promise<Upsell | null> => {
  const upsell = await prismadb.upsell.create({
    data,
  });

  return upsell;
};
