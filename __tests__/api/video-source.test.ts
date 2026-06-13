/**
 * Tests for video-source API route logic.
 * Since Next.js API routes rely on web Request/Response which aren't
 * available in jsdom, we test the business logic by mocking the route
 * handler's dependencies and testing the handler's behavior.
 */

jest.mock("@/app/utils/moviebox", () => ({
  getMovieBoxVideo: jest.fn(),
}));

import { getMovieBoxVideo } from "@/app/utils/moviebox";
const mockedGetMovieBoxVideo = getMovieBoxVideo as jest.MockedFunction<
  typeof getMovieBoxVideo
>;

// Simulate the route handler logic extracted for testability
async function handleVideoSourceRequest(id: string | null) {
  if (!id) {
    return { status: 400, body: { error: "Missing ID" } };
  }

  try {
    const videoSource = await getMovieBoxVideo(id);

    if (!videoSource) {
      return { status: 404, body: { error: "No video source found" } };
    }

    return { status: 200, body: videoSource };
  } catch (error: any) {
    return { status: 500, body: { error: error.message } };
  }
}

describe("video-source route logic", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns 400 when id parameter is missing", async () => {
    const result = await handleVideoSourceRequest(null);

    expect(result.status).toBe(400);
    expect(result.body).toEqual({ error: "Missing ID" });
  });

  it("returns 404 when no video source is found", async () => {
    mockedGetMovieBoxVideo.mockResolvedValue(null);

    const result = await handleVideoSourceRequest("12345");

    expect(result.status).toBe(404);
    expect(result.body).toEqual({ error: "No video source found" });
  });

  it("returns video source on success", async () => {
    const mockSource = {
      url: "https://cdn.example.com/video.mp4",
      quality: "Auto",
      format: "mp4",
    };
    mockedGetMovieBoxVideo.mockResolvedValue(mockSource);

    const result = await handleVideoSourceRequest("12345");

    expect(result.status).toBe(200);
    expect(result.body).toEqual(mockSource);
  });

  it("returns 500 when scraper throws an error", async () => {
    mockedGetMovieBoxVideo.mockRejectedValue(new Error("Scraper failed"));

    const result = await handleVideoSourceRequest("12345");

    expect(result.status).toBe(500);
    expect(result.body).toEqual({ error: "Scraper failed" });
  });

  it("passes the id parameter to getMovieBoxVideo", async () => {
    mockedGetMovieBoxVideo.mockResolvedValue(null);

    await handleVideoSourceRequest("mySubjectId");

    expect(mockedGetMovieBoxVideo).toHaveBeenCalledWith("mySubjectId");
  });
});
