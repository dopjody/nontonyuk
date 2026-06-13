import { cn } from "@/lib/utils";

describe("cn (className utility)", () => {
  it("merges simple class names", () => {
    expect(cn("foo", "bar")).toBe("foo bar");
  });

  it("handles conditional classes via clsx syntax", () => {
    expect(cn("base", false && "hidden", "visible")).toBe("base visible");
  });

  it("deduplicates conflicting Tailwind classes (twMerge)", () => {
    expect(cn("px-4", "px-6")).toBe("px-6");
    expect(cn("text-red-500", "text-blue-500")).toBe("text-blue-500");
  });

  it("returns empty string when called with no arguments", () => {
    expect(cn()).toBe("");
  });

  it("handles undefined and null inputs", () => {
    expect(cn(undefined, null, "valid")).toBe("valid");
  });

  it("handles array inputs", () => {
    expect(cn(["foo", "bar"])).toBe("foo bar");
  });

  it("merges complex Tailwind utility conflicts", () => {
    expect(cn("bg-black/95", "bg-white")).toBe("bg-white");
    expect(cn("rounded-sm", "rounded-lg")).toBe("rounded-lg");
  });
});
