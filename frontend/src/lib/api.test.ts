import { afterEach, describe, expect, it, vi } from "vitest";

describe("api", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("auth rejects invalid response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        json: () => Promise.resolve({ detail: "Invalid password" }),
      })
    );

    const { auth } = await import("./api");
    await expect(auth("wrong")).rejects.toThrow("Invalid password");
  });
});
