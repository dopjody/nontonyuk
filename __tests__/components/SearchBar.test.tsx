import React from "react";
import "@testing-library/jest-dom";
import { render, screen, fireEvent } from "@testing-library/react";

// Mock next/navigation
const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

import SearchBar from "@/app/components/SearchBar";

describe("SearchBar", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the search icon button", () => {
    render(<SearchBar />);
    const buttons = screen.getAllByRole("button");
    expect(buttons.length).toBeGreaterThanOrEqual(1);
  });

  it("expands the search input when the search icon is clicked", () => {
    render(<SearchBar />);
    // Initially no text input
    expect(screen.queryByPlaceholderText("Search movies, shows...")).toBeNull();

    // Click the search button to expand
    const searchButton = screen.getAllByRole("button")[0];
    fireEvent.click(searchButton);

    // Input should now be visible
    expect(
      screen.getByPlaceholderText("Search movies, shows...")
    ).toBeInTheDocument();
  });

  it("uses custom placeholder when provided", () => {
    render(<SearchBar placeholder="Find something..." />);
    const searchButton = screen.getAllByRole("button")[0];
    fireEvent.click(searchButton);

    expect(screen.getByPlaceholderText("Find something...")).toBeInTheDocument();
  });

  it("shows clear button when query has text", () => {
    render(<SearchBar />);
    const searchButton = screen.getAllByRole("button")[0];
    fireEvent.click(searchButton);

    const input = screen.getByPlaceholderText("Search movies, shows...");
    fireEvent.change(input, { target: { value: "action" } });

    // Should now have a clear button (X)
    const buttons = screen.getAllByRole("button");
    expect(buttons.length).toBeGreaterThanOrEqual(2);
  });

  it("clears query when clear button is clicked", () => {
    const mockOnSearch = jest.fn();
    render(<SearchBar onSearch={mockOnSearch} />);

    const searchButton = screen.getAllByRole("button")[0];
    fireEvent.click(searchButton);

    const input = screen.getByPlaceholderText(
      "Search movies, shows..."
    ) as HTMLInputElement;
    fireEvent.change(input, { target: { value: "action" } });

    // Click the clear button (second button in expanded state)
    const buttons = screen.getAllByRole("button");
    const clearButton = buttons[buttons.length - 1];
    fireEvent.click(clearButton);

    expect(input.value).toBe("");
  });

  it("navigates on form submit with non-empty query", () => {
    render(<SearchBar />);
    const searchButton = screen.getAllByRole("button")[0];
    fireEvent.click(searchButton);

    const input = screen.getByPlaceholderText("Search movies, shows...");
    fireEvent.change(input, { target: { value: "dune" } });

    // Submit the form
    const form = input.closest("form")!;
    fireEvent.submit(form);

    expect(mockPush).toHaveBeenCalledWith("/home/search?q=dune");
  });

  it("does not navigate on submit when query is empty", () => {
    render(<SearchBar />);
    const searchButton = screen.getAllByRole("button")[0];
    fireEvent.click(searchButton);

    const input = screen.getByPlaceholderText("Search movies, shows...");
    const form = input.closest("form")!;
    fireEvent.submit(form);

    expect(mockPush).not.toHaveBeenCalled();
  });
});
