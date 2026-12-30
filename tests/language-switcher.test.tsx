import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LanguageSwitcher } from "@/components/language-switcher";

const navigation = vi.hoisted(() => ({
  pathname: "/en/playground",
  search: "demo=1",
}));

vi.mock("next/navigation", () => ({
  usePathname: () => navigation.pathname,
  useSearchParams: () => new URLSearchParams(navigation.search),
}));

describe("LanguageSwitcher", () => {
  beforeEach(() => {
    navigation.pathname = "/en/playground";
    navigation.search = "demo=1";
  });

  it("marks the active language and preserves route context", () => {
    render(<LanguageSwitcher label="Choose language" locale="en" />);

    expect(screen.getByRole("navigation", { name: "Choose language" })).toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(5);
    expect(screen.getByRole("link", { name: "English" })).toHaveAttribute("aria-current", "true");
    expect(screen.getByRole("link", { name: "Español" })).toHaveAttribute(
      "href",
      "/es/playground?demo=1",
    );
  });

  it("replaces an existing locale instead of duplicating it", () => {
    navigation.pathname = "/he/guide";
    render(<LanguageSwitcher label="Choose language" locale="he" />);

    expect(screen.getByRole("link", { name: "Català" })).toHaveAttribute(
      "href",
      "/ca/guide?demo=1",
    );
  });
});
