#!/usr/bin/env python3
"""
Shrink photos for the web and strip hidden metadata (GPS location, camera info).

    python3 tools/prep_images.py ~/Desktop/originals media/photos

* Fixes sideways phone photos (applies the EXIF rotation, then drops EXIF).
* Resizes so the longest side is at most 1600 px and saves as JPEG (quality 82).
* Never touches the originals; writes new <name>.jpg files into the output folder.
* iPhone .heic files need the optional `pillow-heif` package (pip install pillow-heif).
  Without it they're skipped with a message. Or export them as JPEG from Photos first.

Requires Pillow (pip install pillow).
"""
import sys
from pathlib import Path

from PIL import Image, ImageOps

try:  # optional HEIC support
    import pillow_heif
    pillow_heif.register_heif_opener()
    HEIC = True
except ImportError:
    HEIC = False

MAX_SIDE = 1600
QUALITY = 82
EXTS = {".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif"}


def convert(src: Path, dst: Path) -> None:
    with Image.open(src) as im:
        im = ImageOps.exif_transpose(im)  # bake rotation in before we drop EXIF
        if im.mode not in ("RGB", "L"):
            im = im.convert("RGB")
        im.thumbnail((MAX_SIDE, MAX_SIDE), Image.LANCZOS)
        im.save(dst, "JPEG", quality=QUALITY, optimize=True, progressive=True)  # no exif= -> none written


def main() -> int:
    if len(sys.argv) != 3:
        print(__doc__)
        return 2
    src_dir, out_dir = Path(sys.argv[1]).expanduser(), Path(sys.argv[2]).expanduser()
    if not src_dir.is_dir():
        print(f"Input folder not found: {src_dir}")
        return 1
    out_dir.mkdir(parents=True, exist_ok=True)

    done = skipped = 0
    for src in sorted(src_dir.iterdir()):
        if src.suffix.lower() not in EXTS:
            continue
        if src.suffix.lower() in {".heic", ".heif"} and not HEIC:
            print(f"skip  {src.name}  (HEIC needs pillow-heif; export as JPEG instead)")
            skipped += 1
            continue
        dst = out_dir / (src.stem + ".jpg")
        convert(src, dst)
        print(f"ok    {src.name} -> {dst.name}  ({src.stat().st_size // 1024} KB -> {dst.stat().st_size // 1024} KB)")
        done += 1

    print(f"\n{done} converted, {skipped} skipped.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
