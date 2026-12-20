import test from "node:test";
import assert from "node:assert/strict";
import { match, blank, recommend, priceFits } from "../src/data/filter.ts";
import { treks, height } from "../src/data/treks.ts";
test("six routes have stages, heights and distinct IDs", () => {
  assert.equal(new Set(treks.map((t) => t.id)).size, 6);
  for (const t of treks) {
    assert.ok(height(t) > 3000 && height(t) < t.summit);
    assert.ok(t.stages.every((d) => d[2] && d[1] > 0));
  }
});
test("time, region, altitude, month and search constraints", () => {
  assert.equal(match({ ...blank, days: "8" }).length, 0);
  assert.equal(
    match({ ...blank, region: "Everest", altitude: "5000" }, "gOkYo")[0].id,
    "gokyo",
  );
  assert.deepEqual(
    match({ ...blank, month: "Aug" }).map((t) => t.id),
    ["mustang"],
  );
});
test("rank preferences and disclose missing prices", () => {
  const top = recommend({
    ...blank,
    scenery: "Villages",
    experience: "First trek",
    budget: "500",
  })[0];
  assert.equal(top.score, 3);
  assert.equal(top.t.id, "langtang");
  assert.match(top.reasons.join(), /unknown/);
  assert.equal(priceFits({ ...top.t, price: 1000 }, "500"), false);
});
