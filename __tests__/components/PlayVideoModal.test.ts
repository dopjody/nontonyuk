/**
 * Tests for the video ID extraction and server source logic used
 * inside PlayVideoModal. We replicate the pure functions here to
 * test them in isolation without rendering the full React component.
 */

const servers = [
  {
    name: "XYZ",
    url: (id: string) => `https://vidsrc.xyz/embed/movie/${id}`,
    desc: "Cleanest",
  },
  {
    name: "CC",
    url: (id: string) => `https://vidsrc.cc/v2/embed/movie/${id}`,
    desc: "Clean",
  },
  {
    name: "Pro",
    url: (id: string) => `https://vidsrc.pro/embed/movie/${id}`,
    desc: "Good",
  },
  {
    name: "Multi",
    url: (id: string) => `https://multiembed.mov/?video_id=${id}&tmdb=1`,
    desc: "Backup",
  },
];

function getVideoId(videoSource: string | undefined, movieId: string): string {
  const match = videoSource?.match(/\/(?:movie|tv)\/([a-zA-Z0-9]+)/);
  return match ? match[1] : movieId;
}

function getSource(
  server: number,
  videoSource: string | undefined,
  movieId: string
): string {
  const id = getVideoId(videoSource, movieId);
  if (!id) return videoSource || "";

  const serverIndex = server - 1;
  if (serverIndex >= 0 && serverIndex < servers.length) {
    return servers[serverIndex].url(id);
  }
  return videoSource || "";
}

describe("getVideoId", () => {
  it("extracts TMDB ID from a movie videoSource URL", () => {
    expect(
      getVideoId("https://vidsrc.xyz/embed/movie/693134", "fallback")
    ).toBe("693134");
  });

  it("extracts TMDB ID from a tv videoSource URL", () => {
    expect(getVideoId("https://vidsrc.xyz/embed/tv/abc123", "fallback")).toBe(
      "abc123"
    );
  });

  it("falls back to movieId when videoSource has no match", () => {
    expect(getVideoId("https://example.com/random", "myMovieId")).toBe(
      "myMovieId"
    );
  });

  it("falls back to movieId when videoSource is undefined", () => {
    expect(getVideoId(undefined, "fallbackId")).toBe("fallbackId");
  });

  it("falls back to movieId when videoSource is empty string", () => {
    expect(getVideoId("", "fallbackId")).toBe("fallbackId");
  });
});

describe("getSource", () => {
  const videoSource = "https://vidsrc.xyz/embed/movie/693134";

  it("returns XYZ server URL for server 1", () => {
    expect(getSource(1, videoSource, "fallback")).toBe(
      "https://vidsrc.xyz/embed/movie/693134"
    );
  });

  it("returns CC server URL for server 2", () => {
    expect(getSource(2, videoSource, "fallback")).toBe(
      "https://vidsrc.cc/v2/embed/movie/693134"
    );
  });

  it("returns Pro server URL for server 3", () => {
    expect(getSource(3, videoSource, "fallback")).toBe(
      "https://vidsrc.pro/embed/movie/693134"
    );
  });

  it("returns Multi server URL for server 4", () => {
    expect(getSource(4, videoSource, "fallback")).toBe(
      "https://multiembed.mov/?video_id=693134&tmdb=1"
    );
  });

  it("falls back to videoSource for out-of-range server number", () => {
    expect(getSource(5, videoSource, "fallback")).toBe(videoSource);
  });

  it("falls back to videoSource for server number 0", () => {
    expect(getSource(0, videoSource, "fallback")).toBe(videoSource);
  });

  it("uses movieId when videoSource has no extractable ID", () => {
    expect(getSource(1, "https://random.url", "myId")).toBe(
      "https://vidsrc.xyz/embed/movie/myId"
    );
  });

  it("handles undefined videoSource", () => {
    expect(getSource(1, undefined, "myId")).toBe(
      "https://vidsrc.xyz/embed/movie/myId"
    );
  });
});
