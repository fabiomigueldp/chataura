from __future__ import annotations

from pathlib import Path
from urllib.request import urlretrieve

from PIL import Image, ImageDraw, ImageFilter


ROOT = Path(__file__).resolve().parent.parent
ASSETS_DIR = ROOT / "assets"
ICONS_DIR = ASSETS_DIR / "icons"
FONTS_DIR = ASSETS_DIR / "fonts"

FONT_SOURCES = {
    "manrope-latin.woff2": "https://fonts.gstatic.com/s/manrope/v20/xn7gYHE41ni1AdIRggexSg.woff2",
    "space-grotesk-latin.woff2": "https://fonts.gstatic.com/s/spacegrotesk/v22/V8mDoQDjQSkFtoMM3T6r8E7mPbF4Cw.woff2",
    "ibm-plex-mono-400-latin.woff2": "https://fonts.gstatic.com/s/ibmplexmono/v20/-F63fjptAgt5VM-kVkqdyU8n1i8q1w.woff2",
    "ibm-plex-mono-500-latin.woff2": "https://fonts.gstatic.com/s/ibmplexmono/v20/-F6qfjptAgt5VM-kVkqdyU8n3twJwlBFgg.woff2",
    "ibm-plex-mono-600-latin.woff2": "https://fonts.gstatic.com/s/ibmplexmono/v20/-F6qfjptAgt5VM-kVkqdyU8n3vAOwlBFgg.woff2",
}

BADGE_BG = "#2A2565"
BADGE_GLOW = "#5B54B4"
RING_SOFT = (255, 255, 255, 38)
RING_STRONG = (255, 255, 255, 68)
SHADOW = (10, 8, 24, 92)

OUTER_HEXAGON = [
    (12.0, 2.0),
    (20.66, 7.0),
    (20.66, 17.0),
    (12.0, 22.0),
    (3.34, 17.0),
    (3.34, 7.0),
]


def ensure_directories() -> None:
    for path in (ASSETS_DIR, ICONS_DIR, FONTS_DIR):
        path.mkdir(parents=True, exist_ok=True)


def download_fonts() -> None:
    for file_name, url in FONT_SOURCES.items():
        destination = FONTS_DIR / file_name
        if destination.exists() and destination.stat().st_size > 0:
            continue
        print(f"Downloading {file_name}...")
        urlretrieve(url, destination)


def cubic_point(
    p0: tuple[float, float],
    p1: tuple[float, float],
    p2: tuple[float, float],
    p3: tuple[float, float],
    t: float,
) -> tuple[float, float]:
    inv = 1 - t
    x = (
        (inv**3) * p0[0]
        + 3 * (inv**2) * t * p1[0]
        + 3 * inv * (t**2) * p2[0]
        + (t**3) * p3[0]
    )
    y = (
        (inv**3) * p0[1]
        + 3 * (inv**2) * t * p1[1]
        + 3 * inv * (t**2) * p2[1]
        + (t**3) * p3[1]
    )
    return x, y


def sparkle_points(samples_per_curve: int = 40) -> list[tuple[float, float]]:
    segments = [
        ((12.0, 6.0), (12.0, 9.3), (9.3, 12.0), (6.0, 12.0)),
        ((6.0, 12.0), (9.3, 12.0), (12.0, 14.7), (12.0, 18.0)),
        ((12.0, 18.0), (12.0, 14.7), (14.7, 12.0), (18.0, 12.0)),
        ((18.0, 12.0), (14.7, 12.0), (12.0, 9.3), (12.0, 6.0)),
    ]
    points: list[tuple[float, float]] = []
    for index, segment in enumerate(segments):
        start = 0 if index == 0 else 1
        for step in range(start, samples_per_curve + 1):
            t = step / samples_per_curve
            points.append(cubic_point(*segment, t))
    return points


def scale_points(
    points: list[tuple[float, float]], size: int, inset_ratio: float
) -> list[tuple[float, float]]:
    inset = size * inset_ratio
    drawable = size - (inset * 2)
    scale = drawable / 24.0
    return [(inset + (x * scale), inset + (y * scale)) for x, y in points]


def draw_rounded_background(size: int) -> Image.Image:
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    base = Image.new("RGBA", (size, size), BADGE_BG)

    glow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    glow_draw = ImageDraw.Draw(glow)
    glow_draw.ellipse(
        (
            -size * 0.05,
            -size * 0.15,
            size * 0.95,
            size * 0.8,
        ),
        fill=(91, 84, 180, 180),
    )
    glow_draw.ellipse(
        (
            size * 0.35,
            size * 0.22,
            size * 1.15,
            size * 1.05,
        ),
        fill=(255, 255, 255, 18),
    )
    glow = glow.filter(ImageFilter.GaussianBlur(radius=size * 0.12))
    base = Image.alpha_composite(base, glow)

    vignette = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    vignette_draw = ImageDraw.Draw(vignette)
    vignette_draw.ellipse(
        (
            -size * 0.1,
            size * 0.25,
            size * 1.05,
            size * 1.25,
        ),
        fill=(9, 8, 26, 110),
    )
    vignette = vignette.filter(ImageFilter.GaussianBlur(radius=size * 0.16))
    base = Image.alpha_composite(base, vignette)

    radius = round(size * 0.22)
    mask = Image.new("L", (size, size), 0)
    mask_draw = ImageDraw.Draw(mask)
    mask_draw.rounded_rectangle((0, 0, size, size), radius=radius, fill=255)
    canvas.paste(base, mask=mask)
    return canvas


def draw_rings(image: Image.Image, size: int) -> None:
    ring_layer = Image.new("RGBA", image.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(ring_layer)
    cx = cy = size / 2
    outer_radius = size * 0.39
    inner_radius = size * 0.29
    draw.ellipse(
        (cx - outer_radius, cy - outer_radius, cx + outer_radius, cy + outer_radius),
        outline=RING_SOFT,
        width=max(1, round(size * 0.026)),
    )
    draw.ellipse(
        (cx - inner_radius, cy - inner_radius, cx + inner_radius, cy + inner_radius),
        outline=RING_STRONG,
        width=max(1, round(size * 0.034)),
    )
    image.alpha_composite(ring_layer)


def draw_symbol(image: Image.Image, size: int) -> None:
    shadow_layer = Image.new("RGBA", image.size, (0, 0, 0, 0))
    shadow_mask = Image.new("L", image.size, 0)
    shadow_draw = ImageDraw.Draw(shadow_mask)
    outer = scale_points(OUTER_HEXAGON, size, 0.31)
    sparkle = scale_points(sparkle_points(), size, 0.31)
    shadow_draw.polygon(outer, fill=255)
    shadow_draw.polygon(sparkle, fill=0)
    shadow_mask = shadow_mask.filter(ImageFilter.GaussianBlur(radius=size * 0.04))
    shadow_paint = Image.new("RGBA", image.size, SHADOW)
    shadow_paint.putalpha(shadow_mask)
    shadow_layer.alpha_composite(shadow_paint, (0, round(size * 0.016)))
    image.alpha_composite(shadow_layer)

    mask = Image.new("L", image.size, 0)
    mask_draw = ImageDraw.Draw(mask)
    mask_draw.polygon(outer, fill=255)
    mask_draw.polygon(sparkle, fill=0)
    mark = Image.new("RGBA", image.size, (255, 255, 255, 255))
    mark.putalpha(mask)
    image.alpha_composite(mark)


def render_icon(size: int) -> Image.Image:
    oversampled = max(256, size * 8)
    image = draw_rounded_background(oversampled)
    draw_rings(image, oversampled)
    draw_symbol(image, oversampled)
    return image.resize((size, size), Image.Resampling.LANCZOS)


def generate_png_icons() -> None:
    for size in (16, 32, 48, 128):
        icon = render_icon(size)
        target = ICONS_DIR / f"icon-{size}.png"
        icon.save(target)
        print(f"Generated {target.name}")


def generate_svg_badge() -> None:
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="title desc">
  <title id="title">Chat Aura badge</title>
  <desc id="desc">A rounded square indigo badge with aura rings and a geometric hexagon mark.</desc>
  <defs>
    <linearGradient id="badgeGradient" x1="32" y1="28" x2="216" y2="228" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#3B357F"/>
      <stop offset="1" stop-color="{BADGE_BG}"/>
    </linearGradient>
    <radialGradient id="badgeGlow" cx="0" cy="0" r="1" gradientTransform="translate(88 72) rotate(46) scale(158 148)" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="{BADGE_GLOW}" stop-opacity="0.78"/>
      <stop offset="1" stop-color="{BADGE_GLOW}" stop-opacity="0"/>
    </radialGradient>
    <filter id="badgeShadow" x="0" y="0" width="256" height="256" color-interpolation-filters="sRGB">
      <feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="#100C2B" flood-opacity="0.25"/>
    </filter>
  </defs>
  <rect width="256" height="256" rx="56" fill="url(#badgeGradient)"/>
  <rect width="256" height="256" rx="56" fill="url(#badgeGlow)"/>
  <circle cx="128" cy="128" r="100" fill="none" stroke="#FFFFFF" stroke-opacity="0.15"/>
  <circle cx="128" cy="128" r="100" fill="none" stroke="#FFFFFF" stroke-opacity="0.16" stroke-width="7"/>
  <circle cx="128" cy="128" r="74" fill="none" stroke="#FFFFFF" stroke-opacity="0.28" stroke-width="9"/>
  <g filter="url(#badgeShadow)" transform="translate(73 73) scale(4.58)">
    <path d="M12 2 L20.66 7 V17 L12 22 L3.34 17 V7 Z M12 6 C12 9.3 9.3 12 6 12 C9.3 12 12 14.7 12 18 C12 14.7 14.7 12 18 12 C14.7 12 12 9.3 12 6 Z" fill="#FFFFFF" fill-rule="evenodd"/>
  </g>
</svg>
'''
    (ASSETS_DIR / "logo-badge.svg").write_text(svg, encoding="utf-8")


def main() -> None:
    ensure_directories()
    download_fonts()
    generate_svg_badge()
    generate_png_icons()
    print("Assets are ready.")


if __name__ == "__main__":
    main()
