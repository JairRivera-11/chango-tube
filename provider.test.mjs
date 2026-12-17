import assert from "node:assert/strict";
import { test } from "node:test";
process.env.YOUTUBE_API_KEY = "test-only";
const { youtube, usage } = await import("./lib/youtube.ts");
test("Contrato de búsqueda con transporte aislado", async (t) => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(options.headers["X-Goog-Api-Key"], "test-only");
    assert(!url.includes("test-only"));
    calls.push(new URL(url));
    return Response.json(
      calls.length === 1
        ? {
            items: [{ id: { videoId: "uD4izuDMUQA" } }],
            nextPageToken: "page2",
          }
        : {
            items: [
              {
                id: "uD4izuDMUQA",
                snippet: { thumbnails: { medium: { url: "test" } } },
                status: { embeddable: true },
                contentDetails: { duration: "PT29M56S" },
              },
            ],
          },
    );
  });
  const r = await youtube.search(
    new URLSearchParams({ q: "tiempo", duration: "long" }),
  );
  assert.equal(calls[0].searchParams.get("videoDuration"), "long");
  assert.equal(calls[1].searchParams.get("id"), "uD4izuDMUQA");
  assert.equal(r.next, "page2");
  assert.equal(r.videos[0].duration, 1796);
  assert.equal(usage(), 101);
});
test("Detecta cuota del proveedor", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    Response.json(
      { error: { errors: [{ reason: "quotaExceeded" }] } },
      { status: 403 },
    ),
  );
  await assert.rejects(youtube.search(new URLSearchParams()), /Cuota/);
});
