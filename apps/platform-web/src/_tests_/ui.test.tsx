import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { Nav } from "../components/navigation/Nav";
import { NAV_ITEMS } from "../components/navigation/nav-items";
import { AdminPortal } from "../features/admin/AdminPortal";

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
beforeEach(() => window.sessionStorage.clear());
afterEach(() => vi.unstubAllGlobals());

describe("Nav", () => {
  it("links every item", () => {
    render(<MemoryRouter><Nav /></MemoryRouter>);
    for (const item of NAV_ITEMS) expect(screen.getAllByRole("link", { name: item.label }).length).toBeGreaterThan(0);
  });
});

describe("AdminPortal", () => {
  it("shows sign in when there is no token", async () => {
    render(<AdminPortal />);
    expect(await screen.findByLabelText(/admin password/i)).toBeInTheDocument();
  });
  it("rejects a wrong password and clears it", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json({ error: { code: "unauthorized", message: "bad" } }, 401)));
    render(<AdminPortal />);
    await userEvent.type(await screen.findByLabelText(/admin password/i), "wrong");
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/not correct/i);
    expect(window.sessionStorage.length).toBe(0);
  });
  it("opens the knowledge tab after a valid sign in", async () => {
    vi.stubGlobal("fetch", vi.fn((url: string) => Promise.resolve(
      url.endsWith("/session") ? json({ ok: true })
      : url.endsWith("/stats") ? json({ conversations: 0, messages: 0, knowledge_total: 0, knowledge_published: 0 })
      : json([]),
    )));
    render(<AdminPortal />);
    await userEvent.type(await screen.findByLabelText(/admin password/i), "right");
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));
    await waitFor(() => expect(screen.getByText(/add to the knowledge base/i)).toBeInTheDocument());
  });
});
