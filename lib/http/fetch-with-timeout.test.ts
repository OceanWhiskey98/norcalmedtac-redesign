import { afterEach, describe, expect, test, vi } from "vitest";
import { fetchWithTimeout, RequestTimeoutError } from "./fetch-with-timeout";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("fetchWithTimeout", () => {
  test("aborts a stalled request at the configured deadline", async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      "fetch",
      vi.fn((_input: RequestInfo | URL, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () =>
            reject(new DOMException("Aborted", "AbortError")),
          );
        }),
      ),
    );

    const requestExpectation = expect(
      fetchWithTimeout("https://example.test", {}, 1000),
    ).rejects.toBeInstanceOf(RequestTimeoutError);
    await vi.advanceTimersByTimeAsync(1000);

    await requestExpectation;
  });

  test("propagates a provider failure without retrying", async () => {
    const providerError = new Error("provider unavailable");
    const fetchMock = vi.fn().mockRejectedValue(providerError);
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      fetchWithTimeout("https://example.test", {}, 1000),
    ).rejects.toBe(providerError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  test("returns a completed response before the deadline", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("ok")));
    const response = await fetchWithTimeout("https://example.test", {}, 1000);
    expect(await response.text()).toBe("ok");
  });
});
