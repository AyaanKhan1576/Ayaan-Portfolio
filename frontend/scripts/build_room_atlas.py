"""
Module: build_room_atlas.py
Description: Packs the sprite crops used by the interactive room into one small
atlas (public/assets/sprites/room_atlas.png), so the scene does not download the
full source sheets. Update CROPS and the matching coordinates in
src/game/assets/spriteConfig.ts together.

Usage (from the frontend folder, inside the project venv with Pillow installed):
    python scripts/build_room_atlas.py
"""
import json
import logging
from pathlib import Path

from PIL import Image

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

SPRITE_DIR = Path(__file__).resolve().parent.parent / "public" / "assets" / "sprites"
OUTPUT_PATH = SPRITE_DIR / "room_atlas.png"
ATLAS_WIDTH = 256
PADDING = 2

# (frame key, source sheet, x, y, width, height) in source-sheet pixels.
CROPS = [
    ("obj_about_laptop", "items_charms.png", 555, 342, 80, 73),
    ("obj_skills_book", "items_charms.png", 22, 448, 64, 72),
    ("obj_featured_ticket", "items_charms.png", 112, 238, 100, 61),
    ("obj_experience_watch", "items_charms.png", 28, 15, 46, 76),
    ("obj_resume_tag", "items_charms.png", 564, 449, 54, 74),
    ("obj_contact_phone", "items_charms.png", 139, 449, 47, 72),
    ("obj_projects_door", "tileset_blackspace.png", 610, 916, 44, 52),
    ("obj_cat_0", "whitespace_misc.png", 96, 8, 32, 24),
    ("obj_cat_1", "whitespace_misc.png", 128, 8, 32, 24),
    ("obj_lightbulb", "whitespace_misc.png", 134, 161, 21, 30),
]


def build_atlas() -> dict[str, list[int]]:
    """
    Crops every frame in CROPS and packs them row by row into the atlas.

    Returns
    -------
    dict[str, list[int]]
        Frame key mapped to [x, y, width, height] inside the atlas.
    """
    sheets: dict[str, Image.Image] = {}
    placed = []
    x = y = row_height = 0
    for key, sheet_name, sx, sy, width, height in CROPS:
        if sheet_name not in sheets:
            sheet_path = SPRITE_DIR / sheet_name
            try:
                sheets[sheet_name] = Image.open(sheet_path).convert("RGBA")
            except FileNotFoundError:
                logger.error("Source sheet not found: %s", sheet_path)
                raise
        if x + width > ATLAS_WIDTH:
            x, y, row_height = 0, y + row_height + PADDING, 0
        tile = sheets[sheet_name].crop((sx, sy, sx + width, sy + height))
        placed.append((key, tile, x, y, width, height))
        x += width + PADDING
        row_height = max(row_height, height)

    atlas = Image.new("RGBA", (ATLAS_WIDTH, y + row_height), (0, 0, 0, 0))
    for _, tile, ax, ay, _, _ in placed:
        atlas.paste(tile, (ax, ay))
    atlas.save(OUTPUT_PATH, optimize=True)
    logger.info("Wrote %s (%d bytes)", OUTPUT_PATH, OUTPUT_PATH.stat().st_size)
    return {key: [ax, ay, w, h] for key, _, ax, ay, w, h in placed}


if __name__ == "__main__":
    print(json.dumps(build_atlas(), indent=2))
