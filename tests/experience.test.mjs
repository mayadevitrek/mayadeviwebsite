import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { chapters } from "../src/data/chapters.ts";
import { gallery } from "../src/data/content.ts";
import { trace, profilePoints, subdivisions } from "../src/data/relief.ts";
import { treks, height } from "../src/data/treks.ts";
test("all illustrated chapters refer to real assets and days on their sample routes", () => {
  for (const t of treks) {
    let last = 0;
    for (const [day, id, title, body] of chapters[t.id]) {
      assert.ok(day > last && day <= t.stages.length, t.id + " day " + day);
      assert.ok(
        title &&
          body &&
          gallery[id] &&
          existsSync("public/images/" + id + ".webp"),
        id,
      );
      last = day;
    }
  }
});
test("terrain, stage markers and profile use the same waypoint heights", () => {
  const shapes = new Set();
  for (const t of treks) {
    const path = trace(t);
    const points = profilePoints(t, height(t));
    assert.equal(path.length, subdivisions * (t.stages.length - 1) + 1);
    shapes.add(path.map((p) => p.z).join(","));
    for (const [i, [, meters]] of t.stages.entries()) {
      const node = path[i * subdivisions];
      assert.equal(node.meters, meters);
      assert.ok(node.x >= 9 && node.x <= 91 && node.z >= 18 && node.z <= 82);
      assert.ok(
        Math.abs(((92 - points[i][1]) * height(t)) / 82 - meters) < 0.0001,
      );
    }
  }
  assert.equal(shapes.size, treks.length);
});
