import prisma from "./db";
import type { Prisma } from "@prisma/client";

const movieSelectFields = {
  id: true,
  title: true,
  overview: true,
  imageString: true,
  videoSource: true,
  youtubeString: true,
  age: true,
  release: true,
  duration: true,
} as const;

export function movieSelectWithWatchlist(userId: string) {
  return {
    ...movieSelectFields,
    WatchLists: {
      where: { userId },
    },
  } satisfies Prisma.MovieSelect;
}

const CATEGORY_MAP: Record<string, string> = {
  shows: "show",
  movies: "movie",
  recently: "recent",
};

export async function getMoviesByCategory(category: string, userId: string) {
  const dbCategory = CATEGORY_MAP[category];
  if (!dbCategory) {
    throw new Error(`Unknown category: ${category}`);
  }

  return prisma.movie.findMany({
    where: { category: dbCategory },
    select: movieSelectWithWatchlist(userId),
  });
}

export async function getRecentMovies(userId: string) {
  try {
    return await prisma.movie.findMany({
      select: movieSelectWithWatchlist(userId),
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Error fetching recently added:", error);
    return [];
  }
}
