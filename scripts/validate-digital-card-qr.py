#!/usr/bin/env python3
"""Decode the executive QR exports and record a reproducible print simulation."""

from io import BytesIO
from pathlib import Path
from subprocess import check_output, run
from tempfile import TemporaryDirectory
from zipfile import ZipFile

import cairosvg
from PIL import Image, ImageChops
import zxingcpp

ROOT = Path(__file__).resolve().parents[1] / 'deliverables/digital-business-card'
CLEAN = 'https://www.svaratechfusion.com/connect'
CAMPAIGN = CLEAN + '?utm_source=business_card&utm_medium=qr&utm_campaign=executive_networking'
PRINT_SIZES = (25, 30, 35)
DPI = 300
WHITE = (255, 255, 255)
NAVY = (16, 42, 91)
BLACK = (0, 0, 0)
ASSETS = [
    ('SVARA-Executive-QR-Print.svg', CAMPAIGN, 45, NAVY),
    ('SVARA-Executive-QR-2048.png', CAMPAIGN, 45, NAVY),
    ('SVARA-Executive-QR-4096.png', CAMPAIGN, 45, NAVY),
    ('SVARA-Executive-QR-Print.pdf', CAMPAIGN, 45, NAVY),
    ('SVARA-Executive-QR-Black-White.svg', CAMPAIGN, 45, BLACK),
    ('SVARA-Executive-QR-Black-White.png', CAMPAIGN, 45, BLACK),
    ('SVARA-Connect-QR-Clean.svg', CLEAN, 29, NAVY),
    ('SVARA-Connect-QR-Clean.png', CLEAN, 29, NAVY),
]


def rasterize(path, pixels, dpi=DPI):
    match path.suffix:
        case '.svg':
            return Image.open(BytesIO(cairosvg.svg2png(url=str(path), output_width=pixels, output_height=pixels))).convert('RGB')
        case '.pdf':
            with TemporaryDirectory() as tmp:
                prefix = Path(tmp) / 'render'
                run(['pdftoppm', '-png', '-singlefile', '-r', str(dpi), '-scale-to', str(pixels), str(path), str(prefix)], check=True)
                return Image.open(prefix.with_suffix('.png')).convert('RGB')
        case '.png':
            with Image.open(path) as image:
                assert image.mode == 'RGB', f'{path.name} has an unexpected color mode'
                return image.resize((pixels, pixels), Image.Resampling.LANCZOS) if pixels else image.copy()
        case _:
            raise ValueError(path.suffix)


def check_decode(image, expected, name):
    result = zxingcpp.read_barcode(image, formats=zxingcpp.BarcodeFormat.QRCode)
    assert result and result.valid and result.text == expected, f'{name} decoded to {result}'
    assert result.ec_level == 'M', f'{name} has unexpected error correction {result.ec_level}'


def check_geometry(image, modules, color, name):
    width, height = image.size
    assert width == height
    dark_bounds = ImageChops.difference(image, Image.new('RGB', image.size, WHITE)).getbbox()
    assert dark_bounds, f'{name} is blank'
    x1, y1, x2, y2 = dark_bounds
    scale, remainder = divmod(x2 - x1, modules)
    assert scale and remainder == 0 and y2 - y1 == modules * scale
    assert min(x1, y1, width - x2, height - y2) >= scale * 4, f'{name} quiet zone is too small'
    assert set(image.getdata()) == {WHITE, color}, f'{name} has off-palette or antialiased pixels'


def main():
    files = ROOT / 'qr'
    lines = [
        '# SVARA QR validation',
        '',
        f'- Primary payload: `{CAMPAIGN}`',
        f'- Clean payload: `{CLEAN}`',
        '',
        '| Artwork | Full-resolution decode and geometry | 25 mm | 30 mm | 35 mm |',
        '| --- | --- | --- | --- | --- |',
    ]
    for name, expected, modules, color in ASSETS:
        path = files / name
        native = rasterize(path, None if path.suffix == '.png' else (modules + 8) * 20)
        check_decode(native, expected, name)

        # Check palette and exact module geometry at integer resolution. PDF rasterization
        # can antialias where vector coordinates round, so check its vector source separately.
        if path.suffix != '.pdf':
            check_geometry(native, modules, color, name)
        else:
            image_rows = check_output(['pdfimages', '-list', str(path)], text=True).splitlines()[2:]
            assert not image_rows, f'{name} contains embedded raster images'
            assert native.getpixel((0, 0)) == WHITE and native.getpixel((90, 90)) == color
            assert min(ImageChops.difference(native, Image.new('RGB', native.size, WHITE)).getbbox()[:2]) >= 79

        for size in PRINT_SIZES:
            pixels = round(size * DPI / 25.4)
            sample = rasterize(path, pixels)
            check_decode(sample, expected, f'{name} at {size} mm')

        geometry = 'vector PDF, white margin ≥ 4 modules' if path.suffix == '.pdf' else f'{native.width} × {native.height}, white margin ≥ 4 modules'
        lines.append(f'| `{name}` | Pass · {geometry} | Pass | Pass | Pass |')

    archive = files / 'SVARA-Digital-Business-Card-QR-Pack.zip'
    with ZipFile(archive) as package:
        assert set(package.namelist()) == {name for name, *_ in ASSETS}
        for name, *_ in ASSETS:
            assert package.read(name) == (files / name).read_bytes()

    lines.extend([
        '',
        'ZXing-C++ decoded all 8 full-resolution files and all 24 print-size simulations. The campaign values survived exact string comparison. The ZIP contains all 8 verified files.',
        '',
        'Print simulations used 300 dpi (295, 354 and 413 px). SVGs were rendered with CairoSVG and PDFs with Poppler. PNGs were resampled to approximate raster placement. The native exports use opaque white and either SVARA navy (#102A5B, 13.96:1 against white) or black (21:1).',
        '',
        'Error correction M gives a 45-module campaign symbol, 53 modules including the quiet zone. At 25, 30 and 35 mm, the campaign modules are approximately 0.47, 0.57 and 0.66 mm wide. The clean symbol uses 29 modules, 37 including quiet zone. The vector PDF page is 35 mm square.',
        '',
        'Physical proof pending. Scan a finished proof on iPhone and Android before bulk printing, at the selected size on the intended paper and finish. Preserve the whole white quiet zone when placing the SVG or PDF in the card artwork.',
        '',
    ])
    (ROOT / 'QR-Validation.md').write_text('\n'.join(lines), encoding='utf-8')
    print('Passed 8 full-resolution and 24 simulated print decodes, geometry and ZIP integrity')


if __name__ == '__main__':
    main()
