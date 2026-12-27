import { afterEach, describe, expect, it, vi } from "vitest";
import { authApi } from "./api";

afterEach(() => vi.unstubAllGlobals());

describe("authentication API", () => {
  it("sends a normalized code request with browser credentials", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ success: true, data: null }), { status: 202 }));
    vi.stubGlobal("fetch", fetchMock);

    await authApi.sendCode("reader@example.com");

    expect(fetchMock).toHaveBeenCalledWith("http://localhost:3100/api/v1/auth/email/send-otp", expect.objectContaining({
      method: "POST",
      credentials: "include",
      body: JSON.stringify({ email: "reader@example.com" }),
    }));
  });

  it("sends the CSRF header and cookies when refreshing", async () => {
    const credentials = { user: { id: "1", email: "reader@example.com", name: null, avatarUrl: null, role: "USER" }, accessToken: "token", expiresIn: 900 };
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ success: true, data: credentials }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    expect(await authApi.refresh()).toEqual(credentials);
    expect(fetchMock).toHaveBeenCalledWith("http://localhost:3100/api/v1/auth/refresh", expect.objectContaining({
      credentials: "include",
      headers: expect.objectContaining({ "X-CSRF": "1" }),
    }));
  });

  it("surfaces API failures without leaking response internals", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ success: false, error: { code: "RATE_LIMITED", message: "Too many requests" } }), { status: 429 })));
    await expect(authApi.sendCode("reader@example.com")).rejects.toMatchObject({ code: "RATE_LIMITED", status: 429, message: "Too many requests" });
  });

  it("sends the Google credential to the API for verification", async () => {
    const credentials = { user: { id: "1", email: "reader@example.com", name: null, avatarUrl: null, role: "USER" }, accessToken: "access", expiresIn: 900 };
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ success: true, data: credentials }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    expect(await authApi.signInGoogle("google-id-token")).toEqual(credentials);
    expect(fetchMock).toHaveBeenCalledWith("http://localhost:3100/api/v1/auth/google", expect.objectContaining({
      method: "POST",
      credentials: "include",
      body: JSON.stringify({ idToken: "google-id-token" }),
    }));
  });

  it("sends both proofs when linking an existing account", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ success: true, data: { accessToken: "access" } }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    await authApi.linkGoogle("google-id-token", "123456");
    expect(fetchMock).toHaveBeenCalledWith("http://localhost:3100/api/v1/auth/link", expect.objectContaining({
      method: "POST",
      body: JSON.stringify({ idToken: "google-id-token", code: "123456" }),
    }));
  });
});
