import axios from "axios";

jest.mock("axios", () => {
  const mockInstance = {
    get: jest.fn(),
  };
  return {
    __esModule: true,
    default: {
      create: jest.fn(() => mockInstance),
      ...mockInstance,
    },
  };
});

// Must import after mock setup
import { getMovieBoxVideo, VideoSource } from "@/app/utils/moviebox";

// Get the mocked client's get method
const mockedAxios = axios as jest.Mocked<typeof axios>;
const mockClient = (axios as any).create();

describe("getMovieBoxVideo", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("extracts video URL from playUrl pattern in HTML", async () => {
    const fakeHtml = `<html><script>var config = {"playUrl":"https://cdn.example.com/movie.mp4","title":"Test"}</script></html>`;
    mockClient.get.mockResolvedValue({ data: fakeHtml });

    const result = await getMovieBoxVideo("12345");

    expect(result).not.toBeNull();
    expect(result!.url).toBe("https://cdn.example.com/movie.mp4");
    expect(result!.quality).toBe("Auto");
    expect(result!.format).toBe("mp4");
  });

  it("extracts video URL from videoUrl pattern when playUrl is absent", async () => {
    const fakeHtml = `<html><script>{"videoUrl":"https://cdn.example.com/stream.m3u8"}</script></html>`;
    mockClient.get.mockResolvedValue({ data: fakeHtml });

    const result = await getMovieBoxVideo("67890");

    expect(result).not.toBeNull();
    expect(result!.url).toBe("https://cdn.example.com/stream.m3u8");
    expect(result!.format).toBe("hls");
  });

  it("falls back to m3u8 regex match when no playUrl/videoUrl patterns exist", async () => {
    const fakeHtml = `<html><body>Watch here: "https://streaming.example.com/live/movie.m3u8?token=abc" now</body></html>`;
    mockClient.get.mockResolvedValue({ data: fakeHtml });

    const result = await getMovieBoxVideo("99999");

    expect(result).not.toBeNull();
    expect(result!.url).toBe(
      "https://streaming.example.com/live/movie.m3u8?token=abc"
    );
    expect(result!.format).toBe("hls");
  });

  it("returns null when no video URL is found in the HTML", async () => {
    const fakeHtml = `<html><body>No video here</body></html>`;
    mockClient.get.mockResolvedValue({ data: fakeHtml });

    const result = await getMovieBoxVideo("00000");

    expect(result).toBeNull();
  });

  it("returns null on network error", async () => {
    mockClient.get.mockRejectedValue(new Error("Network Error"));

    const result = await getMovieBoxVideo("11111");

    expect(result).toBeNull();
  });

  it("detects mp4 format for non-m3u8 URLs", async () => {
    const fakeHtml = `<html><script>{"playUrl":"https://cdn.example.com/video.mp4"}</script></html>`;
    mockClient.get.mockResolvedValue({ data: fakeHtml });

    const result = await getMovieBoxVideo("22222");

    expect(result).not.toBeNull();
    expect(result!.format).toBe("mp4");
  });

  it("detects hls format for m3u8 URLs from playUrl", async () => {
    const fakeHtml = `<html><script>{"playUrl":"https://cdn.example.com/stream.m3u8"}</script></html>`;
    mockClient.get.mockResolvedValue({ data: fakeHtml });

    const result = await getMovieBoxVideo("33333");

    expect(result).not.toBeNull();
    expect(result!.format).toBe("hls");
  });
});
