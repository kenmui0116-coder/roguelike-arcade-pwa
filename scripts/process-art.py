#!/usr/bin/env python3
"""
Roguelike Arcade PWA — Nano Banana Art Asset Processor
Processes raw PNG/JPG assets pulled from Google Drive (20_ART_ASSETS/):
- Resizes & compresses covers/backgrounds to lightweight WebP
- Auto-slices uniform grid sprite sheets (e.g. 2x2, 2x3, 3x4) into individual sprites
- Optional flood-fill background removal from outer border pixels (for solid-bg Nano Banana sprites)
- Emits assets/<game>/art-manifest.json consumed by shared/hub-bridge.js RL_ASSETS
"""

import argparse
import collections
import json
import os
from pathlib import Path
from PIL import Image


def flood_remove_bg(img: Image.Image, tolerance: int = 34, tight: bool = False) -> Image.Image:
    rgba = img.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()

    # Sample the 4 corners to find the dominant background color
    corners = [px[0, 0], px[w - 1, 0], px[0, h - 1], px[w - 1, h - 1]]
    bg_r = sum(c[0] for c in corners) // 4
    bg_g = sum(c[1] for c in corners) // 4
    bg_b = sum(c[2] for c in corners) // 4
    is_chroma_green = bg_g >= 200 and bg_r <= 70 and bg_b <= 70

    def is_bg(c):
        r, g, b, _ = c
        if is_chroma_green:
            # Exterior chroma-green flood (catches anti-aliased bright green edges too)
            spill = g - max(r, b)
            return g >= 135 and spill >= 58
        return (
            abs(r - bg_r) <= tolerance
            and abs(g - bg_g) <= tolerance
            and abs(b - bg_b) <= tolerance
        )

    visited = bytearray(w * h)
    q = collections.deque()
    for x in range(w):
        for y in (0, h - 1):
            if is_bg(px[x, y]):
                idx = y * w + x
                if not visited[idx]:
                    visited[idx] = 1
                    q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if is_bg(px[x, y]):
                idx = y * w + x
                if not visited[idx]:
                    visited[idx] = 1
                    q.append((x, y))

    while q:
        x, y = q.popleft()
        px[x, y] = (0, 0, 0, 0)
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                nidx = ny * w + nx
                if not visited[nidx] and is_bg(px[nx, ny]):
                    visited[nidx] = 1
                    q.append((nx, ny))

    # Remove enclosed pure #00FF00 pockets (e.g. inside spider legs, drone rings, plasma orbits)
    # without harming genuine green art (mint/emerald/olive).
    if is_chroma_green:
        for y in range(h):
            for x in range(w):
                r, g, b, a = px[x, y]
                if a == 0:
                    continue
                if g >= 215 and r <= 55 and b <= 55:
                    px[x, y] = (0, 0, 0, 0)
                    visited[y * w + x] = 1

        # Soft 2-pass edge green despill for pixels touching transparent background
        for _ in range(2):
            border_coords = []
            for y in range(h):
                for x in range(w):
                    r, g, b, a = px[x, y]
                    if a == 0:
                        continue
                    touches_bg = False
                    for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                        if 0 <= nx < w and 0 <= ny < h and px[nx, ny][3] == 0:
                            touches_bg = True
                            break
                    if touches_bg:
                        spill = g - max(r, b)
                        if spill > 15:
                            border_coords.append((x, y, r, g, b, a, spill))
            for x, y, r, g, b, a, spill in border_coords:
                new_g = max(r, b)
                new_a = max(0, int(a * max(0.0, 1.0 - (spill / 95.0))))
                px[x, y] = (r, new_g, b, new_a)

    # Tight crop & optional square center pad
    bbox = rgba.getbbox()
    if bbox:
        cropped = rgba.crop(bbox)
        if tight:
            return cropped
        side = int(max(cropped.width, cropped.height) * 1.12)
        canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
        canvas.paste(cropped, ((side - cropped.width) // 2, (side - cropped.height) // 2), cropped)
        return canvas
    return rgba


def save_webp(img: Image.Image, out_path: Path, max_dim: int, quality: int = 84):
    out_path.parent.mkdir(parents=True, exist_ok=True)
    im = img.copy()
    if max(im.width, im.height) > max_dim:
        im.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
    im.save(out_path, format="WEBP", quality=quality, method=6)


def slice_sheet(src_path: Path, out_dir: Path, rows: int, cols: int, keys: list[str],
                remove_bg: bool = True, tolerance: int = 34, sprite_size: int = 512,
                group: str = "sprites", no_pad: bool = False, quality: int = 88, tight: bool = False) -> dict:
    sheet = Image.open(src_path).convert("RGBA")
    cw = sheet.width / cols
    ch = sheet.height / rows
    entries = {}
    idx = 0
    for r in range(rows):
        for c in range(cols):
            if idx >= len(keys):
                break
            key = keys[idx]
            idx += 1
            pad_x = cw * (0.01 if no_pad else 0.02)
            pad_y = ch * (0.01 if no_pad else 0.02)
            box = (
                int(c * cw + pad_x),
                int(r * ch + pad_y),
                int((c + 1) * cw - pad_x),
                int((r + 1) * ch - pad_y),
            )
            cell = sheet.crop(box)
            if remove_bg:
                cell = flood_remove_bg(cell, tolerance=tolerance, tight=tight)
            rel_file = f"{group}/{key}.webp"
            save_webp(cell, out_dir / rel_file, max_dim=sprite_size, quality=quality)
            entries[key] = rel_file
    return entries


def main():
    parser = argparse.ArgumentParser(description="Process Nano Banana art assets into WebP + art-manifest.json")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_img = sub.add_parser("image", help="Optimize single cover/background/ui/sprite image")
    p_img.add_argument("--src", required=True)
    p_img.add_argument("--game", required=True)
    p_img.add_argument("--group", choices=["hub", "backgrounds", "sprites", "ui", "tiles", "vfx", "frames"], required=True)
    p_img.add_argument("--key", required=True)
    p_img.add_argument("--max-dim", type=int, default=1920)
    p_img.add_argument("--quality", type=int, default=88)
    p_img.add_argument("--remove-bg", action="store_true")
    p_img.add_argument("--tight", action="store_true")
    p_img.add_argument("--tolerance", type=int, default=34)

    p_sheet = sub.add_parser("sheet", help="Slice uniform grid sprite sheet into WebP sprites")
    p_sheet.add_argument("--src", required=True)
    p_sheet.add_argument("--game", required=True)
    p_sheet.add_argument("--group", choices=["sprites", "tiles", "vfx", "frames", "ui"], default="sprites")
    p_sheet.add_argument("--rows", type=int, required=True)
    p_sheet.add_argument("--cols", type=int, required=True)
    p_sheet.add_argument("--keys", required=True, help="Comma-separated sprite keys in row-major order")
    p_sheet.add_argument("--sprite-size", type=int, default=512)
    p_sheet.add_argument("--quality", type=int, default=88)
    p_sheet.add_argument("--keep-bg", action="store_true")
    p_sheet.add_argument("--no-pad", action="store_true")
    p_sheet.add_argument("--tight", action="store_true")
    p_sheet.add_argument("--tolerance", type=int, default=34)

    args = parser.parse_args()
    root = Path(__file__).resolve().parent.parent

    if args.cmd == "image":
        img = Image.open(args.src)
        if args.remove_bg:
            img = flood_remove_bg(img, tolerance=args.tolerance, tight=args.tight)
        if args.group == "hub":
            out_path = root / "assets" / "hub" / f"{args.key}.webp"
            save_webp(img, out_path, max_dim=args.max_dim, quality=args.quality)
            print(json.dumps({"ok": True, "out": str(out_path.relative_to(root)), "bytes": out_path.stat().st_size}))
            return
        game_dir = root / "assets" / args.game
        rel_file = f"{args.group}/{args.key}.webp"
        out_path = game_dir / rel_file
        save_webp(img, out_path, max_dim=args.max_dim, quality=args.quality)
        manifest_path = game_dir / "art-manifest.json"
        manifest = json.loads(manifest_path.read_text("utf-8")) if manifest_path.exists() else {"sprites": {}, "backgrounds": {}, "ui": {}, "tiles": {}, "vfx": {}, "frames": {}}
        manifest.setdefault(args.group, {})[args.key] = rel_file
        manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", "utf-8")
        print(json.dumps({"ok": True, "out": str(out_path.relative_to(root)), "bytes": out_path.stat().st_size}))

    elif args.cmd == "sheet":
        keys = [k.strip() for k in args.keys.split(",") if k.strip()]
        game_dir = root / "assets" / args.game
        entries = slice_sheet(
            Path(args.src), game_dir, args.rows, args.cols, keys,
            remove_bg=not args.keep_bg, tolerance=args.tolerance, sprite_size=args.sprite_size,
            group=args.group, no_pad=args.no_pad, quality=args.quality, tight=args.tight
        )
        manifest_path = game_dir / "art-manifest.json"
        manifest = json.loads(manifest_path.read_text("utf-8")) if manifest_path.exists() else {"sprites": {}, "backgrounds": {}, "ui": {}, "tiles": {}, "vfx": {}, "frames": {}}
        manifest.setdefault(args.group, {}).update(entries)
        manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", "utf-8")
        print(json.dumps({"ok": True, "group": args.group, "sliced": len(entries), "keys": list(entries.keys())}))


if __name__ == "__main__":
    main()
