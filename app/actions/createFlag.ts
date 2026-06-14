'use server';

import { Flag } from '@/lib/generated/prisma';
import prismadb from '@/lib/prismadb';

interface CreateFlagInput {
  flaggerId: string;
  contentId: string;
  selected: Record<string, { checked: boolean; reason: string, message: string; type: string; }>;
}

export const createFlag = async (
  data: CreateFlagInput
): Promise<Flag | null> => {
  const reasons = Object.values(data.selected)
    .filter(item => item.checked)
    .map(item => ({
      type: item.type,
      reason: item.reason,
      message: item.message,
    }));

  const flag = await prismadb.flag.create({
    data: {
      flaggerId: data.flaggerId,
      contentId: data.contentId,
      data: {
        create: reasons,
      },
    },
    include: {
      data: true,
    },
  });

  return flag;
};
