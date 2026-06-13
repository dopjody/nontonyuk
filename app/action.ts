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
    throw new Error("You must be signed in to add to your watchlist");
  }

  if (!movieId) {
    throw new Error("Movie ID is required");
  }

  try {
    await prisma.watchList.create({
      data: {
        userId: session.user.email,
        movieId: movieId,
      }
    });
  } catch (error) {
    console.error("Failed to add to watchlist:", error);
    throw new Error("Failed to add to watchlist. Please try again.");
  }

  revalidatePath(pathname);
}

export async function deleteFromWatchlist(formData: FormData) {
  "use server"
  const watchlistId = formData.get('watchlistId') as string;
  const pathname = formData.get("pathname") as string;

  if (!watchlistId) {
    throw new Error("Watchlist item ID is required");
  }

  try {
    await prisma.watchList.delete({
      where: {
        id: watchlistId
      },
    });
  } catch (error) {
    console.error("Failed to remove from watchlist:", error);
    throw new Error("Failed to remove from watchlist. Please try again.");
  }

  revalidatePath(pathname);
}
