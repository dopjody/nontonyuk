import React from "react";
import "@testing-library/jest-dom";
import { render, screen, fireEvent } from "@testing-library/react";

jest.mock("next/navigation", () => ({
  usePathname: () => "/home",
}));

jest.mock("@/app/action", () => ({
  addTowatchlist: jest.fn(),
  deleteFromWatchlist: jest.fn(),
}));

jest.mock("@/app/components/PlayVideoModal", () => {
  return function MockPlayVideoModal(props: { state: boolean; title: string }) {
    return props.state ? (
      <div data-testid="play-modal">{props.title}</div>
    ) : null;
  };
});

import { MovieCard } from "@/app/components/MovieCard";

const defaultProps = {
  title: "Test Movie",
  overview: "A great test movie",
  movieId: "123",
  watchList: false,
  wachtListId: "",
  youtubeUrl: "https://youtube.com/watch?v=test",
  year: 2024,
  age: 13,
  time: 2.5,
  videoSource: "https://vidsrc.xyz/embed/movie/123",
};

describe("MovieCard", () => {
  it("renders movie title", () => {
    render(<MovieCard {...defaultProps} />);
    expect(screen.getByText("Test Movie")).toBeInTheDocument();
  });

  it("renders movie overview", () => {
    render(<MovieCard {...defaultProps} />);
    expect(screen.getByText("A great test movie")).toBeInTheDocument();
  });

  it("renders year, age rating, and duration", () => {
    render(<MovieCard {...defaultProps} />);
    expect(screen.getByText("2024")).toBeInTheDocument();
    expect(screen.getByText("13+")).toBeInTheDocument();
    expect(screen.getByText("2.5h")).toBeInTheDocument();
  });

  it("opens play modal when play button is clicked", () => {
    render(<MovieCard {...defaultProps} />);

    expect(screen.queryByTestId("play-modal")).toBeNull();

    const playButton = screen.getAllByRole("button")[0];
    fireEvent.click(playButton);

    expect(screen.getByTestId("play-modal")).toBeInTheDocument();
    expect(screen.getByTestId("play-modal")).toHaveTextContent("Test Movie");
  });

  it("shows add-to-watchlist form when not in watchlist", () => {
    render(<MovieCard {...defaultProps} watchList={false} />);

    const forms = document.querySelectorAll("form");
    expect(forms.length).toBe(1);

    // Should have hidden inputs for movieId and pathname
    const movieIdInput = forms[0].querySelector(
      'input[name="movieId"]'
    ) as HTMLInputElement;
    expect(movieIdInput).not.toBeNull();
    expect(movieIdInput.value).toBe("123");
  });

  it("shows remove-from-watchlist form when in watchlist", () => {
    render(
      <MovieCard {...defaultProps} watchList={true} wachtListId="wl-456" />
    );

    const forms = document.querySelectorAll("form");
    expect(forms.length).toBe(1);

    const watchlistIdInput = forms[0].querySelector(
      'input[name="watchlistId"]'
    ) as HTMLInputElement;
    expect(watchlistIdInput).not.toBeNull();
    expect(watchlistIdInput.value).toBe("wl-456");
  });
});
