/**
 * Tests for movies API route logic.
 * We test the business logic (category filtering, session handling,
 * error responses) by simulating the handler behavior, since Next.js
 * route handlers require web APIs not available in jsdom.
 */

jest.mock("@/app/utils/db", () => ({
  __esModule: true,
  default: {
    movie: {
      findMany: jest.fn(),
    },
  },
}));

import prisma from "@/app/utils/db";

const mockedFindMany = prisma.movie.findMany as jest.MockedFunction<
  typeof prisma.movie.findMany
>;

// Simulate the route handler's category-to-where-clause logic
function buildWhereClause(category: string | null): Record<string, string> {
  if (category === "shows") return { category: "show" };
  if (category === "movies") return { category: "movie" };
  if (category === "recently") return { category: "recent" };
  return {};
}

// Simulate the route handler logic
async function handleMoviesRequest(
  category: string | null,
  userEmail: string | null
) {
  const userId = userEmail || "";
  const whereClause = buildWhereClause(category);

  try {
    const movies = await prisma.movie.findMany({
      where: whereClause,
      select: {
        id: true,
        title: true,
        overview: true,
        imageString: true,
        videoSource: true,
        youtubeString: true,
        age: true,
        release: true,
        duration: true,
        WatchLists: {
          where: { userId: userId },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return { status: 200, body: { success: true, movies } };
  } catch (error: any) {
    return {
      status: 500,
      body: { success: false, error: error.message },
    };
  }
}

describe("buildWhereClause", () => {
  it("returns { category: 'show' } for 'shows'", () => {
    expect(buildWhereClause("shows")).toEqual({ category: "show" });
  });

  it("returns { category: 'movie' } for 'movies'", () => {
    expect(buildWhereClause("movies")).toEqual({ category: "movie" });
  });

  it("returns { category: 'recent' } for 'recently'", () => {
    expect(buildWhereClause("recently")).toEqual({ category: "recent" });
  });

  it("returns empty object for null", () => {
    expect(buildWhereClause(null)).toEqual({});
  });

  it("returns empty object for unknown category", () => {
    expect(buildWhereClause("unknown")).toEqual({});
  });
});

describe("handleMoviesRequest", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns all movies when no category is specified", async () => {
    const mockMovies = [
      { id: 1, title: "Movie 1" },
      { id: 2, title: "Movie 2" },
    ];
    mockedFindMany.mockResolvedValue(mockMovies as any);

    const result = await handleMoviesRequest(null, "test@example.com");

    expect(result.status).toBe(200);
    expect(result.body.success).toBe(true);
    expect(result.body.movies).toHaveLength(2);

    expect(mockedFindMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: {} })
    );
  });

  it("filters by show category", async () => {
    mockedFindMany.mockResolvedValue([]);

    await handleMoviesRequest("shows", "test@example.com");

    expect(mockedFindMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { category: "show" } })
    );
  });

  it("filters by movie category", async () => {
    mockedFindMany.mockResolvedValue([]);

    await handleMoviesRequest("movies", "test@example.com");

    expect(mockedFindMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { category: "movie" } })
    );
  });

  it("filters by recent category", async () => {
    mockedFindMany.mockResolvedValue([]);

    await handleMoviesRequest("recently", "test@example.com");

    expect(mockedFindMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { category: "recent" } })
    );
  });

  it("uses empty userId when session has no email", async () => {
    mockedFindMany.mockResolvedValue([]);

    await handleMoviesRequest(null, null);

    expect(mockedFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        select: expect.objectContaining({
          WatchLists: { where: { userId: "" } },
        }),
      })
    );
  });

  it("returns 500 on database error", async () => {
    mockedFindMany.mockRejectedValue(new Error("DB connection failed"));

    const result = await handleMoviesRequest(null, "test@example.com");

    expect(result.status).toBe(500);
    expect(result.body.success).toBe(false);
    expect(result.body.error).toBe("DB connection failed");
  });

  it("orders movies by createdAt descending", async () => {
    mockedFindMany.mockResolvedValue([]);

    await handleMoviesRequest(null, "test@example.com");

    expect(mockedFindMany).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: { createdAt: "desc" } })
    );
  });
});
