import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { chapters } from "../src/data/chapters.ts";
import { gallery } from "../src/data/content.ts";
import { places, sheet, summits, profilePoints } from "../src/data/relief.ts";
import { treks, height } from "../src/data/treks.ts";
test("all photo chapters refer to real assets and days on their sample routes", () => {
  for (const t of treks) {
    let last = 0;
    for (const [day, id, title, body] of chapters[t.id]) {
      assert.ok(day > last && day <= t.stages.length, t.id + " day " + day);
      assert.ok(
        title &&
          body &&
          gallery[id] &&
          existsSync("public/images/" + id + ".webp") &&
          existsSync("public/images/" + id + "-small.webp") &&
          id.startsWith(t.id === "mustang" ? "mustang/" : "trails/" + t.id + "/"),
        id,
      );
      last = day;
    }
  }
});
test("terrain covers the summits and stops, while profiles retain itinerary heights", () => {
  for (const t of treks) {
    const { project, id, cols, rows } = sheet(t);
    const data = readFileSync("public/terrain/" + id + ".bin");
    assert.equal(data.length, cols * rows * 2);
    assert.ok(existsSync("public/terrain/" + id + ".webp"));
    const points = profilePoints(t, height(t));
    for (const [i, [name, meters]] of t.stages.entries()) {
      assert.ok(
        Math.abs(((92 - points[i][1]) * height(t)) / 82 - meters) < 0.0001,
      );
      assert.ok(places[name], name);
      if (i === t.stages.length - 1) continue;
      const [u, v] = project(places[name]);
      assert.ok(u > 0 && u < 1 && v > 0 && v < 1, name);
      const idx =
        Math.round(v * (rows - 1)) * cols + Math.round(u * (cols - 1));
      assert.ok(
        Math.abs(data.readUInt16LE(2 * idx) - meters) < 300,
        name + " marker outside expected elevation band",
      );
    }
    const [x, y] = project(summits[t.id]);
    assert.ok(x > 0 && x < 1 && y > 0 && y < 1, t.peak);
    const offset =
      Math.round(y * (rows - 1)) * cols + Math.round(x * (cols - 1));
    assert.ok(Math.abs(data.readUInt16LE(2 * offset) - t.summit) < 400, t.peak);
  }
});

test("every preview language covers navigation and all illustrated chapters", () => {
  const keys = [
    "Treks",
    "About Us",
    "Plan Your Trek",
    "Himalayan Explorer",
    "Travel Guide",
    "2D map",
    "3D terrain",
    "Dashed lines connect approximate stops. Never use for navigation.",
  ];
  for (const t of treks) {
    keys.push(t.name, t.name + " Trek", t.intro);
    for (const [, , heading, copy] of chapters[t.id]) keys.push(heading, copy);
  }
  for (const language of ["fr", "zh", "th", "es", "ja", "ko", "de"]) {
    const messages = JSON.parse(
      readFileSync("src/locales/" + language + ".json", "utf8"),
    );
    for (const key of keys)
      assert.ok(messages[key]?.trim(), language + " missing " + key);
  }
});

test("Annapurna Base Camp has five credited photographs per itinerary day", async () => {
  const { periods, sanctuary } = await import("../src/data/annapurna.ts");
  const { frames, photos, highlights } =
    await import("../src/data/photographs.ts");
  const stages = treks.find((t) => t.id === "annapurna").stages;
  assert.deepEqual(periods, [
    "Morning",
    "Lunch",
    "Afternoon",
    "Evening",
    "Night",
  ]);
  assert.equal(sanctuary.length, stages.length);
  assert.equal(frames.length, stages.length);
  const folder = "public/images/sanctuary/";
  const credits = readFileSync(folder + "credits.txt", "utf8");
  assert.ok(existsSync(folder + "hiker.webp"));
  for (const [day, moments] of sanctuary.entries()) {
    assert.equal(moments.length, periods.length);
    assert.equal(frames[day].length, periods.length);
    assert.ok(
      moments.some(
        ([place, metres]) =>
          place === stages[day][0] && metres === stages[day][1],
      ),
    );
    assert.ok(frames[day].some((id) => "sanctuary/" + id === highlights[day]));
  }
  assert.equal(new Set(frames.flat()).size, stages.length * periods.length);
  for (const id of frames.flat()) {
    const { title, author, license, terms, source } = photos[id];
    assert.match(license, /^CC (BY(-SA)? [0-9]\.[0-9])$|^CC0$/);
    assert.equal(new URL(terms).hostname, "creativecommons.org");
    assert.equal(new URL(source).hostname, "commons.wikimedia.org");
    for (const value of [title, author, license, terms, source])
      assert.ok(value && credits.includes(value));
    const data = readFileSync(folder + id + ".webp");
    assert.ok(existsSync(folder + "compact/" + id + ".webp"));
    assert.equal(data.toString("ascii", 8, 12), "WEBP");
    assert.equal(data.toString("ascii", 12, 16), "VP8 ");
    assert.ok((data.readUInt16LE(26) & 0x3fff) >= 1600);
  }
  for (const language of ["fr", "zh", "th", "es", "ja", "ko", "de"]) {
    const messages = JSON.parse(
      readFileSync("src/locales/" + language + ".json", "utf8"),
    );
    for (const word of [
      ...periods,
      "Trail story",
      "Time of day",
      "Scroll to walk",
      "Trip details",
      "Jump to day",
      "Photo credits",
      ...sanctuary.flat().map((m) => m[2]),
    ])
      assert.ok(messages[word]?.trim(), language + " missing " + word);
  }
});

test("optimized photographs and terrain are available", () => {
  for (const id of Object.keys(gallery)) {
    for (const suffix of ["", "-small"]) {
      const file = "public/images/" + id + suffix + ".webp";
      assert.equal(readFileSync(file).toString("ascii", 8, 12), "WEBP", file);
    }
  }
  for (const t of treks) {
    assert.ok(existsSync("public/terrain/compact/" + sheet(t).id + ".webp"));
  }
});
