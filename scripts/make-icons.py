"""Generate simple QuickBill PWA icons without external dependencies."""
import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "public"


def png_chunk(kind: bytes, data: bytes) -> bytes:
    return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data) & 0xFFFFFFFF)


def make_icon(size: int) -> bytes:
    bg = (0, 55, 176)
    white = (255, 255, 255)
    rows = []
    for y in range(size):
        row = bytearray([0])
        for x in range(size):
            nx, ny = x / size, y / size
            # stylized lightning bolt polygon around the center
            bolt = (
                0.46 <= nx <= 0.60
                and (
                    (0.18 <= ny < 0.46 and nx >= 0.50 + (0.46 - ny) * 0.35)
                    or (0.46 <= ny <= 0.54 and nx >= 0.40 + (ny - 0.46) * 2.0)
                    or (0.54 < ny <= 0.82 and nx <= 0.44 + (0.82 - ny) * 0.55)
                )
            )
            row.extend(white if bolt else bg)
        rows.append(bytes(row))
    raw = b"".join(rows)
    header = struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + png_chunk(b"IHDR", header) + png_chunk(b"IDAT", zlib.compress(raw, 9)) + png_chunk(b"IEND", b"")


if __name__ == "__main__":
    for size in (192, 512):
        (ROOT / f"icon-{size}.png").write_bytes(make_icon(size))
        print(f"wrote icon-{size}.png")
