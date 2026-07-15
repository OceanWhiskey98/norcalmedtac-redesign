import assert from "node:assert/strict";
import test from "node:test";
import {
  requireSanityTarget,
  sanityTargetLabel,
} from "./environment.mjs";

test("missing project ID fails closed", () => {
  assert.throws(
    () => requireSanityTarget({ NEXT_PUBLIC_SANITY_DATASET: "preview" }),
    /Missing NEXT_PUBLIC_SANITY_PROJECT_ID/,
  );
});

test("missing dataset fails closed", () => {
  assert.throws(
    () =>
      requireSanityTarget({
        NEXT_PUBLIC_SANITY_PROJECT_ID: "example-project",
      }),
    /Missing NEXT_PUBLIC_SANITY_DATASET/,
  );
});

test("blank values fail closed", () => {
  assert.throws(
    () =>
      requireSanityTarget({
        NEXT_PUBLIC_SANITY_PROJECT_ID: "example-project",
        NEXT_PUBLIC_SANITY_DATASET: "   ",
      }),
    /Missing NEXT_PUBLIC_SANITY_DATASET/,
  );
});

test("an explicit preview target is accepted", () => {
  assert.deepEqual(
    requireSanityTarget({
      NEXT_PUBLIC_SANITY_PROJECT_ID: "preview-project",
      NEXT_PUBLIC_SANITY_DATASET: "preview",
    }),
    { projectId: "preview-project", dataset: "preview" },
  );
});

test("an explicit production target is accepted and identified", () => {
  const target = requireSanityTarget({
    NEXT_PUBLIC_SANITY_PROJECT_ID: "production-project",
    NEXT_PUBLIC_SANITY_DATASET: "production",
  });

  assert.equal(sanityTargetLabel(target), "production-project/production");
});
