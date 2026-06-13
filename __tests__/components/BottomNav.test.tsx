import React from "react";
import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";

let mockPathname = "/home";
jest.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
}));

import BottomNav from "@/app/components/BottomNav";

describe("BottomNav", () => {
  it("renders all four navigation items", () => {
    render(<BottomNav />);

    expect(screen.getByText("Home")).toBeInTheDocument();
    expect(screen.getByText("Search")).toBeInTheDocument();
    expect(screen.getByText("Categories")).toBeInTheDocument();
    expect(screen.getByText("My List")).toBeInTheDocument();
  });

  it("links to correct paths", () => {
    render(<BottomNav />);

    const homeLink = screen.getByText("Home").closest("a");
    expect(homeLink).toHaveAttribute("href", "/home");

    const searchLink = screen.getByText("Search").closest("a");
    expect(searchLink).toHaveAttribute("href", "/home/search");

    const categoriesLink = screen.getByText("Categories").closest("a");
    expect(categoriesLink).toHaveAttribute("href", "/home/movies");

    const myListLink = screen.getByText("My List").closest("a");
    expect(myListLink).toHaveAttribute("href", "/home/user/list");
  });

  it("highlights the active link based on current pathname", () => {
    mockPathname = "/home";
    const { unmount } = render(<BottomNav />);

    const homeLink = screen.getByText("Home").closest("a");
    expect(homeLink?.className).toContain("text-red-500");

    const searchLink = screen.getByText("Search").closest("a");
    expect(searchLink?.className).toContain("text-gray-400");

    unmount();
  });

  it("highlights search when on /home/search", () => {
    mockPathname = "/home/search";
    render(<BottomNav />);

    const searchLink = screen.getByText("Search").closest("a");
    expect(searchLink?.className).toContain("text-red-500");
  });

  it("highlights categories when on /home/movies", () => {
    mockPathname = "/home/movies";
    render(<BottomNav />);

    const categoriesLink = screen.getByText("Categories").closest("a");
    expect(categoriesLink?.className).toContain("text-red-500");
  });

  it("highlights my list when on /home/user/list", () => {
    mockPathname = "/home/user/list";
    render(<BottomNav />);

    const myListLink = screen.getByText("My List").closest("a");
    expect(myListLink?.className).toContain("text-red-500");
  });

  it("renders a nav element", () => {
    mockPathname = "/home";
    render(<BottomNav />);
    expect(screen.getByRole("navigation")).toBeInTheDocument();
  });
});
