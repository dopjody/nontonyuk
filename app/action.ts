"use server"

import { revalidatePath } from "next/cache";
import prisma from "./utils/db"
import { getServerSession } from "next-auth";
import authOptions from "./utils/auth";

export async function addTowatchlist(formData: FormData) {
  "use server"
  const movieId = formData.get('movieId') as string;
  const pathname = formData.get("pathname") as string;
  const session = await getServerSession(authOptions)

  if (!session?.user?.email) {
    throw new Error("Unauthorized");
  }

  await prisma.watchList.create({
    data: {
      userId: session.user.email,
      movieId: movieId,
    }
  });

  revalidatePath(pathname);
}

export async function deleteFromWatchlist(formData: FormData) {
  "use server"
  const watchlistId = formData.get('watchlistId') as string;
  const pathname = formData.get("pathname") as string;
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    throw new Error("Unauthorized");
  }

  // Verify ownership before deleting
  const watchlistEntry = await prisma.watchList.findUnique({
    where: { id: watchlistId },
  });

  if (!watchlistEntry || watchlistEntry.userId !== session.user.email) {
    throw new Error("Not found or unauthorized");
  }

  await prisma.watchList.delete({
    where: {
      id: watchlistId
    },
  });

  revalidatePath(pathname);
}
