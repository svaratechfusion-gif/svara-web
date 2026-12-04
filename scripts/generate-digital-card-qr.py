#!/usr/bin/env python3
"""Generate standalone, opaque print artwork for an SVARA digital card."""

import argparse
from pathlib import Path
from urllib.parse import urlencode, urlsplit
from zipfile import ZIP_DEFLATED, ZipFile

from PIL import Image, ImageDraw
from qrcode import QRCode
from qrcode.constants import ERROR_CORRECT_M
from reportlab.lib.colors import HexColor, white
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas

DEFAULT_URL = 'https://www.svaratechfusion.com/connect'
CAMPAIGN = {'utm_source': 'business_card', 'utm_medium': 'qr', 'utm_campaign': 'executive_networking'}
DESTINATION = Path(__file__).resolve().parents[1] / 'deliverables/digital-business-card/qr'
NAVY = '#102A5B'
BLACK = '#000000'
QUIET_ZONE = 4


def qr_matrix(url):
    # M balances damage tolerance and module size on small, unobstructed prints.
    qr = QRCode(error_correction=ERROR_CORRECT_M, border=QUIET_ZONE)
    qr.add_data(url)
    qr.make(fit=True)
    return qr.get_matrix()


def dark_runs(matrix):
    """Yield horizontal runs of filled modules in a top-down coordinate space."""
    for y, row in enumerate(matrix):
        start = None
        for x, dark in enumerate([*row, False]):
            if dark and start is None:
                start = x
            elif not dark and start is not None:
                yield start, y, x - start
                start = None


def write_svg(path, matrix, color):
    size = len(matrix)
    shape = ''.join(f'M{x} {y}h{width}v1h-{width}z' for x, y, width in dark_runs(matrix))
    path.write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="35mm" height="35mm" '
        f'viewBox="0 0 {size} {size}" shape-rendering="crispEdges">\n'
        f'<rect width="{size}" height="{size}" fill="#FFFFFF"/>\n'
        f'<path fill="{color}" d="{shape}"/>\n</svg>\n',
        encoding='utf-8',
    )


def write_png(path, matrix, color, pixels):
    scale = pixels // len(matrix)
    offset = (pixels - len(matrix) * scale) // 2
    image = Image.new('RGB', (pixels, pixels), 'white')
    draw = ImageDraw.Draw(image)
    for x, y, width in dark_runs(matrix):
        left, top = offset + x * scale, offset + y * scale
        draw.rectangle((left, top, left + width * scale - 1, top + scale - 1), fill=color)
    image.save(path, dpi=(300, 300), optimize=True)


def write_pdf(path, matrix, color):
    size = len(matrix)
    page = 35 * mm
    module = page / size
    pdf = canvas.Canvas(str(path), pagesize=(page, page), pageCompression=1, invariant=1)
    pdf.setTitle('SVARA Digital Business Card QR')
    pdf.setFillColor(white)
    pdf.rect(0, 0, page, page, stroke=0, fill=1)
    pdf.setFillColor(HexColor(color))
    marks = pdf.beginPath()
    for x, y, width in dark_runs(matrix):
        marks.rect(x * module, (size - y - 1) * module, width * module, module)
    pdf.drawPath(marks, stroke=0, fill=1)
    pdf.showPage()
    pdf.save()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--url', default=DEFAULT_URL, help='Permanent HTTPS card URL without query parameters or fragment')
    parser.add_argument('--campaign', default=CAMPAIGN['utm_campaign'])
    parser.add_argument('--prefix', default='SVARA-Executive', help='Filename prefix for the primary QR artwork')
    parser.add_argument('--clean-prefix', default='SVARA-Connect')
    parser.add_argument('--zip-name', default='SVARA-Digital-Business-Card-QR-Pack')
    parser.add_argument('--output', type=Path, default=DESTINATION)
    args = parser.parse_args()
    url = urlsplit(args.url)
    if url.scheme != 'https' or not url.hostname or url.query or url.fragment or url.username:
        parser.error('--url must be a permanent HTTPS card URL')
    for name in (args.prefix, args.clean_prefix, args.zip_name):
        if not name or Path(name).name != name or name in {'.', '..'}:
            parser.error('Filename prefixes and ZIP name must be plain filenames')

    target = f'{args.url}?{urlencode({**CAMPAIGN, "utm_campaign": args.campaign})}'
    primary = qr_matrix(target)
    clean = qr_matrix(args.url)
    print(f'Campaign QR: {len(primary) - 2 * QUIET_ZONE} modules per side (M) → {target}')
    print(f'Clean QR: {len(clean) - 2 * QUIET_ZONE} modules per side (M) → {args.url}')

    args.output.mkdir(parents=True, exist_ok=True)
    artwork = [
        (f'{args.prefix}-QR-Print.svg', write_svg, primary, NAVY, ()),
        (f'{args.prefix}-QR-2048.png', write_png, primary, NAVY, (2048,)),
        (f'{args.prefix}-QR-4096.png', write_png, primary, NAVY, (4096,)),
        (f'{args.prefix}-QR-Print.pdf', write_pdf, primary, NAVY, ()),
        (f'{args.prefix}-QR-Black-White.svg', write_svg, primary, BLACK, ()),
        (f'{args.prefix}-QR-Black-White.png', write_png, primary, BLACK, (2048,)),
        (f'{args.clean_prefix}-QR-Clean.svg', write_svg, clean, NAVY, ()),
        (f'{args.clean_prefix}-QR-Clean.png', write_png, clean, NAVY, (2048,)),
    ]
    for name, write, matrix, color, options in artwork:
        write(args.output / name, matrix, color, *options)
    with ZipFile(args.output / f'{args.zip_name}.zip', 'w', compression=ZIP_DEFLATED) as archive:
        for name, *_ in artwork:
            archive.write(args.output / name, name)


if __name__ == '__main__':
    main()
