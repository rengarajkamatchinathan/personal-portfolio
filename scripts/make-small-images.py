"""Makes the small WebP copies of the project screenshots used by cards and thumbnails.

Run from the project folder after adding screenshots to public/projects/web (needs Pillow):
    python scripts/make-small-images.py
"""
from pathlib import Path
from PIL import Image

SOURCE = Path("public/projects/web")
WIDTHS = {"card": 960, "thumb": 240}

for picture in sorted(SOURCE.glob("*.jpg")):
    for folder, width in WIDTHS.items():
        target = SOURCE / folder / f"{picture.stem}.webp"
        target.parent.mkdir(exist_ok=True)
        with Image.open(picture) as image:
            image.thumbnail((width, width * 4), Image.LANCZOS)
            image.save(target, quality=80, method=6)
