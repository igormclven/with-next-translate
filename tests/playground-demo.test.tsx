import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import I18nProvider from "next-translate/I18nProvider";
import { describe, expect, it, vi } from "vitest";
import { PlaygroundDemo } from "@/components/playground-demo";
import messages from "../locales/en/playground.json";

vi.mock("next/router", () => ({
  useRouter: () => ({
    asPath: "/en/playground",
    defaultLocale: "en",
    locale: "en",
    locales: ["en", "ca", "es", "ar", "he"],
    pathname: "/en/playground",
    query: {},
    route: "/en/playground",
  }),
}));

function renderPlayground() {
  return render(
    <I18nProvider lang="en" namespaces={{ playground: messages }}>
      <PlaygroundDemo />
    </I18nProvider>,
  );
}

describe("PlaygroundDemo", () => {
  it("renders interpolated and plural copy", () => {
    renderPlayground();

    expect(screen.getByRole("heading", { name: "Hello, friend!" })).toBeInTheDocument();
    expect(screen.getByText("2 items")).toBeInTheDocument();
    expect(screen.getByText("Trans")).toBeInTheDocument();
  });

  it("updates the preview from client interactions", async () => {
    const user = userEvent.setup();
    renderPlayground();

    await user.type(screen.getByLabelText("Your name"), "Ada");
    fireEvent.change(screen.getByLabelText("Item count"), { target: { value: "3" } });

    expect(screen.getByRole("heading", { name: "Hello, Ada!" })).toBeInTheDocument();
    expect(screen.getByText("3 items")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Reset preview/ }));
    expect(screen.getByRole("heading", { name: "Hello, friend!" })).toBeInTheDocument();
    expect(screen.getByText("2 items")).toBeInTheDocument();
  });
});
