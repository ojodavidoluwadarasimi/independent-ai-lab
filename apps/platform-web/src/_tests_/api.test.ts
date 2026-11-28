import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { adminToken, api, ApiError, clientId } from "../services/api";

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

beforeEach(() => { window.sessionStorage.clear(); window.localStorage.clear(); });
afterEach(() => vi.unstubAllGlobals());

describe("api client", () => {
  it("sends a stable client id and no auth header by default", async () => {
    const f = vi.fn().mockResolvedValue(json([]));
    vi.stubGlobal("fetch", f);
    await api.conversations();
    const headers = f.mock.calls[0][1].headers;
    expect(headers["X-Client-Id"]).toBe(clientId());
    expect(clientId()).toBe(clientId());
    expect(headers.Authorization).toBeUndefined();
  });
  it("adds the bearer token once set", async () => {
    adminToken.set("t0ken");
    const f = vi.fn().mockResolvedValue(json({ ok: true }));
    vi.stubGlobal("fetch", f);
    await api.admin.session();
    expect(f.mock.calls[0][1].headers.Authorization).toBe("Bearer t0ken");
  });
  it("maps the error envelope to ApiError", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json({ error: { code: "unauthorized", message: "Nope" } }, 401)));
    await expect(api.admin.stats()).rejects.toMatchObject({ status: 401, code: "unauthorized", message: "Nope" });
  });
  it("reports an unreachable backend", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fail")));
    await expect(api.health()).rejects.toBeInstanceOf(ApiError);
  });
  it("handles 204 responses", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 204 })));
    await expect(api.admin.deleteKnowledge("x")).resolves.toBeUndefined();
  });
});
