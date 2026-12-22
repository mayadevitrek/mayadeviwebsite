"""Build regional relief from SRTMGL1 GeoTIFFs. Run at repo root with
/usr/bin/python3 scripts/terrain.py /path/to/tiles  (GDAL, NumPy, FFmpeg).
Inputs: https://github.com/fafa1899/SRTM/tree/baefbef74e73d091ef94505492ca3b84526a9aa1/SRTM-GL1/Eurasia
N26E079.tif through N30E088.tif, elevation in metres, WGS84.
"""
import json
import subprocess
import sys
from pathlib import Path
import numpy as np
from osgeo import gdal

gdal.UseExceptions()
gdal.PushErrorHandler("CPLQuietErrorHandler")
tiles = Path(sys.argv[1])
out = Path("public/terrain")


def sample(bounds, w, h, mercator=False):
    west, south, east, north = bounds
    x = np.linspace(west, east, w)
    if mercator:
        # The national atlas uses Web Mercator. Regional sheets are linear in latitude.
        top, bottom = np.arcsinh(np.tan(np.radians([north, south])))
        y = np.degrees(np.arctan(np.sinh(np.linspace(top, bottom, h))))
    else:
        y = np.linspace(north, south, h)
    grid = np.empty((h, w), dtype=np.float32)
    for lat in np.unique(y.astype(int)):
        rows = np.where(y.astype(int) == lat)[0]
        sy = np.rint((lat+1-y[rows])*3600).astype(int)
        for lon in np.unique(x.astype(int)):
            cols = np.where(x.astype(int) == lon)[0]
            sx = np.rint((x[cols]-lon)*3600).astype(int)
            tile = gdal.Open(str(tiles / f"N{lat}E{lon:03}.tif"))
            assert tile.RasterXSize == tile.RasterYSize == 3601
            grid[np.ix_(rows, cols)] = tile.ReadAsArray()[np.ix_(sy, sx)]
    assert grid.min() >= 0 and grid.max() <= 9000, (grid.min(), grid.max())
    return grid


def relief(grid, step, dry):
    # Hypsometric tints, north-west illumination and multi-scale hillshade.
    dy, dx = np.gradient(grid, step)
    slope = np.hypot(dx, dy)
    sun = (.58 + .62*dx + .53*dy) / np.sqrt(1+slope**2)
    broad = grid.copy()
    for i in [1, 2, 4, 8]:
        for axis in (0, 1):
            broad = (np.roll(broad, i, axis) + broad*2 + np.roll(broad, -i, axis)) / 4
    sy, sx = np.gradient(broad, step)
    light = np.clip(.7 + .51*sun + .26*(sx+sy) + .18*(grid-broad)/(step*3), .28, 1.32)
    # High, steep faces retain more exposed rock.
    level = grid - np.maximum(0, slope-.48)*np.clip((grid-3900)*.85, 0, 2500)
    heights = [0, 1200, 2400, 3300, 4140, 4700, 5000, 5370, 6100, 8900]
    palette = [[106,139,98], [59,104,81], [48,91,77], [105,124,90],
               [158,147,111], [150,138,119], [141,141,134], [189,199,199],
               [231,241,243], [255,255,255]]
    if dry:
        palette[2:5] = [[114,110,78], [172,139,98], [190,158,118]]
    rgb = np.empty((*grid.shape, 3), dtype=np.uint8)
    for i, tint in enumerate([19, 36, 54]):
        rgb[:, :, i] = np.clip(np.interp(level, heights, np.array(palette)[:,i]) * light
                               + tint*np.maximum(0, 1-light), 0, 255)
    return rgb


for name, bounds in json.loads(Path("src/data/bounds.json").read_text()).items():
    if sys.argv[2:] and name not in sys.argv[2:]:
        continue
    west, south, east, north = bounds
    width = (east-west)*111320*np.cos(np.radians((north+south)/2))
    depth = (north-south)*111320
    # One node per interval endpoint. The viewer reads row-major unsigned metres.
    if name != "nepal":
        heights = sample(bounds, 385, 385)
        heights.astype('<u2').tofile(out / (name+'.bin'))
    w = 2304 if name == 'nepal' else 1536
    h = round(w*depth/width/2)*2
    raster = sample(bounds, w, h, mercator=name == "nepal")
    print(name, raster.min(), raster.max(), flush=True)
    rgb = relief(raster, width/(w-1), name == 'mustang')
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo",
                    "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-i", "-",
                    "-c:v", "libwebp", "-quality", "90", str(out / (name+'.webp'))],
                   input=rgb.tobytes(), check=True)
