"use server";

import prismadb from "@/lib/prismadb";
import { revalidateTag } from "next/cache";

export async function checkUsername(username: string) {
  const normalizedUsername = username.toLowerCase();
  const found = await prismadb.user.findFirst({
    where: {
      username: {
        equals: normalizedUsername,
        mode: 'insensitive',
      }
    },
    select: { id: true },
  });

  return !!found;
}

// ✅ server action to set username
export async function setUsername(
  username: string,
  name: string,
  id: string
) {
  // check if username already exists
  const exists = await checkUsername(username);
  if (exists) {
    throw new Error("Username already taken");
  }

  const user = await prismadb.user.update({
    where: { id: id },
    data: { username, name },
  });

  revalidateTag(`rootUser-${id}`)

  return user;
}

export async function getUserByClerkId(id: string) {
  return await prismadb.user.findUnique({
    where: { id },
    select: {
      username: true,
      name: true,
    },
  });
}
