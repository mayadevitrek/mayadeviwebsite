// Bake periodic, sunlit volumes for the moving cloud banks. Only WebP textures
// ship to the browser. To regenerate, run node scripts/clouds.mjs with FFmpeg.
import { execFileSync } from "node:child_process";

const width = 1536,
  height = 256,
  depth = 88;
const clamp = (x) => Math.max(0, Math.min(1, x));
const fade = (x) => x * x * (3 - 2 * x);
const mix = (a, b, t) => a + (b - a) * t;
const field = new Float32Array(1 << 20);
let seed = 79453;
for (let i = 0; i < field.length; i++) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  field[i] = seed / 2147483648 - 1;
}
// Wrap the horizontal coordinate at every octave so the wind never jumps.
function noise(x, y, z, period) {
  const i = Math.floor(x),
    j = Math.floor(y),
    k = Math.floor(z);
  const a = fade(x - i),
    b = fade(y - j),
    c = fade(z - k);
  const l = (i + period) % period,
    r = (i + 1 + period) % period;
  const p = j * 239 + k * 10427,
    m = field.length - 1;
  const row = (q) => mix(field[(q + l) & m], field[(q + r) & m], a);
  return mix(
    mix(row(p), row(p + 239), b),
    mix(row(p + 10427), row(p + 10666), b),
    c,
  );
}
function render(name, period, shadow, light, rim) {
  const pixels = new Uint8Array(width * height * 4);
  const sun = new Float32Array(depth * width).fill(1);
  const nextSun = new Float32Array(depth * width);
  const row = new Float32Array(depth * width);
  for (let y = 0; y < height; y++) {
    const h = (y / height - 0.53) * 3;
    for (let z = 0; z < depth; z++) {
      const d = (2 * z) / depth - 1;
      for (let x = 0; x < width; x++) {
        const p = z * width + x;
        const flow = (x / width) * period + 0.34 * h;
        const w = 1.35 * d + period;
        const u = flow + 0.18 * noise(2 * flow, 2 * h, 2 * w + 7, 2 * period);
        const v =
          h +
          0.23 * noise(flow, h * 0.8, w + 13, period) +
          0.11 * noise(3 * flow, 3 * h, 3 * w + 1, 3 * period);
        let density = 0.135 - 0.61 * h * h - 0.84 * d * d;
        for (let f = 1, amp = 0.72; f <= 64; f *= 2, amp *= 0.59) {
          const n = noise(f * u, f * v, f * w, period * f);
          density += amp * (f < 4 ? n : 0.36 - Math.abs(n));
        }
        const alpha = clamp(density * 1.5) * 0.135 * clamp(5 * (1 - d * d));
        row[p] = alpha;
        // March sunlight from above and to the right, towards the viewer.
        const right = z * width + ((x + 2) % width);
        const incoming =
          z === depth - 1 ? 1 : mix(sun[right], sun[right + width], 0.45);
        nextSun[p] = incoming * (1 - alpha * 1.25);
      }
    }
    sun.set(nextSun);
    for (let x = 0; x < width; x++) {
      let opacity = 0,
        illumination = 0;
      for (let z = 0; z < depth; z++) {
        const p = z * width + x,
          weight = (1 - opacity) * row[p];
        illumination += weight * (sun[p] * 1.12 + 0.09 - 0.115 * h);
        opacity += weight;
      }
      const color = clamp(illumination / (opacity || 1));
      const index = (y * width + x) * 4;
      for (let i = 0; i < 3; i++)
        pixels[index + i] = Math.round(
          mix(
            mix(shadow[i], light[i], clamp(color * 1.6)),
            rim[i],
            clamp((color - 0.625) / 0.375),
          ),
        );
      pixels[index + 3] = Math.round(255 * opacity);
    }
  }
  execFileSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-y",
      "-f",
      "rawvideo",
      "-pix_fmt",
      "rgba",
      "-s",
      width + "x" + height,
      "-i",
      "pipe:0",
      "-frames:v",
      "1",
      "-c:v",
      "libwebp",
      "-quality",
      "90",
      "public/images/" + name + ".webp",
    ],
    { input: pixels },
  );
}
render("sunlit", 15, [74, 88, 112], [255, 165, 126], [255, 228, 172]);
render("valley", 11, [45, 68, 98], [152, 169, 192], [231, 219, 221]);
