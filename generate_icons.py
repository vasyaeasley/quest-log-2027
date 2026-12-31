#!/usr/bin/env python3
"""Draws the Quest Log campfire emblem and writes every icon the PWA needs.

Standard library only: PNGs are packed by hand with zlib and struct.
Run: python3 generate_icons.py
"""
import math
import struct
import zlib
from pathlib import Path

SIZE = 32
OUT = Path(__file__).resolve().parent / "icons"
BG = (0x0B, 0x0D, 0x14)

PALETTE = {
    "o": 0x1A0F1E, "d": 0x8E2233, "r": 0xE8451F, "a": 0xFF8A2A, "y": 0xFFD24C, "w": 0xFFF6CF,
    "l": 0x4A2A1C, "L": 0x7A4A2A, "H": 0xB57A45, "s": 0x262D42, "S": 0x4A5674, "T": 0x8B98BC,
}

# 22 columns, placed at x=5, y=4. Maskable exports add a separate safe margin.
FIRE = """
...........o..........
..........oro.........
..........orro........
.........orrro...o....
....o...orarro..oro...
...oro..orarrro.oro...
...orro.oraarrroorro..
...orrooraaarrrrrrro..
..orrrrraaaaarrarrro..
..orrarraayaaaraarro..
..orraaaayyaaaaaarro..
..orraaayyyyaayaarro..
..odraayyywyyyyaardo..
..odraayywwwyyyaardo..
...odraaywwwwyyaardo..
...oddraayywwyaarddo..
.oooodddaayyaaadddooo.
oHHLLoooddaaaddoooLHHo
oLLHHLLLoooooooLLHHLLo
..oollLLHHLLLHHLLlloo.
..sTsoollLHHHLlloosTs.
...sSTsoooLLLooosTSs..
.....sSTSsoosTSTSs....
.......sssSSssss......
""".strip().split("\n")

EMBERS = {(9, 7): "a", (22, 5): "r", (12, 3): "y", (20, 9): "a", (8, 11): "r"}
BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
GLOW = [BG, (0x17, 0x10, 0x19), (0x26, 0x15, 0x1C), (0x3B, 0x1D, 0x1C)]


def rgb(value):
    return (value >> 16, value >> 8 & 255, value & 255)


def emblem():
    """Return a SIZE x SIZE grid of RGB tuples: dithered glow, embers, then the fire."""
    grid = []
    for y in range(SIZE):
        row = []
        for x in range(SIZE):
            distance = math.hypot(x - 15.5, (y - 17) * 1.05)
            level = max(0.0, (15.0 - distance) / 3.6)
            step = int(level + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16)
            row.append(GLOW[min(step, len(GLOW) - 1)])
        grid.append(row)
    for (x, y), key in EMBERS.items():
        grid[y][x] = rgb(PALETTE[key])
    for j, line in enumerate(FIRE):
        if len(line) != 22:
            raise ValueError(f"fire row {j} is {len(line)} wide, expected 22")
        for i, key in enumerate(line):
            if key != ".":
                grid[j + 4][i + 5] = rgb(PALETTE[key])
    return grid


def png(path, grid, size, maskable=False):
    """Nearest-neighbour upscale by a whole number, centred on an opaque background."""
    scale = size // (40 if maskable else SIZE)
    pad = (size - scale * SIZE) // 2
    blank = bytes(BG)
    empty = b"\0" + blank * size
    raw = bytearray(empty * pad)
    for row in grid:
        line = b"\0" + blank * pad + b"".join(bytes(c) * scale for c in row)
        raw += (line + blank * (size - pad - scale * SIZE)) * scale
    raw += empty * (size - pad - scale * SIZE)

    def chunk(tag, data):
        body = tag + data
        return struct.pack(">I", len(data)) + body + struct.pack(">I", zlib.crc32(body))

    header = struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0)  # 8-bit RGB, no alpha
    path.write_bytes(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header) + chunk(b"IDAT", zlib.compress(bytes(raw), 9)) + chunk(b"IEND", b""))


def svg(path, grid):
    """Run-length encoded rects: one per horizontal span of a single colour."""
    background = "#%02x%02x%02x" % BG
    parts = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {SIZE} {SIZE}" shape-rendering="crispEdges">', f'<rect width="{SIZE}" height="{SIZE}" fill="{background}"/>']
    for y, row in enumerate(grid):
        x = 0
        while x < SIZE:
            end = x
            while end < SIZE and row[end] == row[x]:
                end += 1
            if row[x] != BG:
                parts.append(f'<rect x="{x}" y="{y}" width="{end - x}" height="1" fill="#%02x%02x%02x"/>' % row[x])
            x = end
    path.write_text("".join(parts) + "</svg>\n", encoding="utf-8")


def main():
    OUT.mkdir(exist_ok=True)
    grid = emblem()
    for name, size in {"apple-touch-icon-180.png": 180, "icon-192.png": 192, "icon-512.png": 512, "favicon-32.png": 32}.items():
        png(OUT / name, grid, size)
        print(f"wrote icons/{name} ({size}x{size})")
    for size in (192, 512):
        png(OUT / f"maskable-{size}.png", grid, size, maskable=True)
    svg(OUT / "icon.svg", grid)
    print("wrote icons/icon.svg")


if __name__ == "__main__":
    main()
