"""
Module: optimize_media.py
Description: Generates compressed WebP copies of the project and honors images used by
the professional pages, and writes a TypeScript lookup table that maps each original
public path to its optimized copy.

The originals under public/assets stay untouched because the interactive room loads
them through its own asset manifest. Optimized files are written to public/media/optimized,
which that manifest generator does not scan.

Requirements: Pillow with WebP support (python -m pip install Pillow).

Usage (from the frontend directory):
    python scripts/optimize_media.py            # regenerate stale files only
    python scripts/optimize_media.py --force    # regenerate everything
"""

from __future__ import annotations

import argparse
import json
import logging
import re
import sys
from dataclasses import dataclass
from pathlib import Path

from PIL import Image, ImageOps

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
logger = logging.getLogger("optimize_media")

FRONTEND_DIR = Path(__file__).resolve().parent.parent
PUBLIC_DIR = FRONTEND_DIR / "public"
OUTPUT_DIR = PUBLIC_DIR / "media" / "optimized"
MANIFEST_PATH = FRONTEND_DIR / "src" / "data" / "optimizedImages.ts"

# Source folder (relative to public/) -> longest edge of the generated copy, in pixels.
# 1600px keeps architecture diagrams legible in the preview dialog on high-density screens.
SOURCES: dict[str, int] = {
    "assets/projects": 1600,
    "assets/honors": 1400,
}
IMAGE_SUFFIXES = {".png", ".jpg", ".jpeg"}
WEBP_QUALITY = 80


@dataclass(frozen=True)
class OptimizedImage:
    """Result of optimizing one source image."""

    public_path: str
    optimized_path: str
    width: int
    height: int
    source_bytes: int
    output_bytes: int


def slugify(name: str) -> str:
    """
    Converts a file stem into a URL-safe slug.

    Parameters
    ----------
    name : str
        File stem, possibly containing spaces or punctuation.

    Returns
    -------
    str
        Lowercase slug made of letters, digits, and single hyphens.
    """
    slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    return slug or "image"


def target_size(width: int, height: int, max_edge: int) -> tuple[int, int]:
    """
    Scales dimensions down so the longest edge fits max_edge, preserving aspect ratio.

    Parameters
    ----------
    width, height : int
        Source dimensions in pixels.
    max_edge : int
        Maximum length of the longest edge.

    Returns
    -------
    tuple[int, int]
        Output dimensions; unchanged when the source is already small enough.
    """
    longest = max(width, height)
    if longest <= max_edge:
        return width, height
    scale = max_edge / longest
    return max(1, round(width * scale)), max(1, round(height * scale))


def optimize_image(source: Path, destination: Path, max_edge: int, force: bool) -> OptimizedImage:
    """
    Writes a resized WebP copy of source to destination unless an up-to-date copy exists.

    Parameters
    ----------
    source : Path
        Original image file.
    destination : Path
        Output .webp path.
    max_edge : int
        Longest edge of the output in pixels.
    force : bool
        Regenerate even when the destination is newer than the source.

    Returns
    -------
    OptimizedImage
        Paths, output dimensions, and byte sizes.
    """
    stale = force or not destination.exists() or destination.stat().st_mtime < source.stat().st_mtime
    if stale:
        with Image.open(source) as opened:
            # Apply camera orientation so phone photos are not rendered sideways.
            image = ImageOps.exif_transpose(opened)
            has_alpha = image.mode in ("RGBA", "LA") or (image.mode == "P" and "transparency" in image.info)
            image = image.convert("RGBA" if has_alpha else "RGB")
            size = target_size(image.width, image.height, max_edge)
            if size != (image.width, image.height):
                image = image.resize(size, Image.Resampling.LANCZOS)
            destination.parent.mkdir(parents=True, exist_ok=True)
            image.save(destination, "WEBP", quality=WEBP_QUALITY, method=6)
        logger.info("wrote %s", destination.relative_to(PUBLIC_DIR).as_posix())

    with Image.open(destination) as output:
        width, height = output.size

    return OptimizedImage(
        public_path="/" + source.relative_to(PUBLIC_DIR).as_posix(),
        optimized_path="/" + destination.relative_to(PUBLIC_DIR).as_posix(),
        width=width,
        height=height,
        source_bytes=source.stat().st_size,
        output_bytes=destination.stat().st_size,
    )


def write_manifest(results: list[OptimizedImage]) -> None:
    """
    Writes the TypeScript lookup table consumed by the SmartImage component.

    Parameters
    ----------
    results : list[OptimizedImage]
        Optimized images, already sorted for deterministic output.
    """
    entries = {
        item.public_path: {"src": item.optimized_path, "width": item.width, "height": item.height}
        for item in results
    }
    body = json.dumps(entries, indent=2, ensure_ascii=False)
    MANIFEST_PATH.write_text(
        "// Generated by scripts/optimize_media.py. Do not edit by hand.\n"
        "export type OptimizedImage = { src: string; width: number; height: number };\n\n"
        f"export const optimizedImages: Record<string, OptimizedImage> = {body};\n",
        encoding="utf-8",
        newline="\n",
    )
    logger.info("wrote %s (%d entries)", MANIFEST_PATH.relative_to(FRONTEND_DIR).as_posix(), len(entries))


def main() -> int:
    """Entry point. Returns a process exit code."""
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--force", action="store_true", help="regenerate every image")
    args = parser.parse_args()

    results: list[OptimizedImage] = []
    failures = 0
    for folder, max_edge in SOURCES.items():
        source_dir = PUBLIC_DIR / folder
        if not source_dir.is_dir():
            logger.error("source folder not found: %s", source_dir)
            return 1
        out_dir = OUTPUT_DIR / Path(folder).name
        used_slugs: set[str] = set()
        for source in sorted(source_dir.iterdir()):
            if source.suffix.lower() not in IMAGE_SUFFIXES:
                continue
            slug = slugify(source.stem)
            # Two sources that slugify identically (for example "a b.png" and "a-b.png") keep distinct outputs.
            if slug in used_slugs:
                slug = f"{slug}-{source.suffix.lower().lstrip('.')}"
            used_slugs.add(slug)
            try:
                results.append(optimize_image(source, out_dir / f"{slug}.webp", max_edge, args.force))
            except (OSError, ValueError) as error:
                failures += 1
                logger.error("failed to optimize %s: %s", source, error)

    write_manifest(sorted(results, key=lambda item: item.public_path))
    before = sum(item.source_bytes for item in results)
    after = sum(item.output_bytes for item in results)
    logger.info("%d images: %.1f MB -> %.1f MB", len(results), before / 1e6, after / 1e6)
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
