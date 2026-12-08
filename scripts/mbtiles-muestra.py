#!/usr/bin/env python3
# Uso: python3 scripts/mbtiles-muestra.py muestra.mbtiles   (requiere Pillow: pip install pillow)
# Genera un MBTiles de prueba (PNG) sobre el centro de Medellín, zoom 13 a 16.
# Cada tesela muestra su z/x/y en esquema XYZ para comprobar la inversión de filas (CA-02.5).
import io, math, sqlite3, sys
from PIL import Image, ImageDraw
salida = sys.argv[1]
oeste, sur, este, norte = -75.5800, 6.2350, -75.5550, 6.2600
def tile(lon, lat, z):
    n = 2 ** z
    x = int((lon + 180) / 360 * n)
    y = int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n)
    return x, y
db = sqlite3.connect(salida)
db.executescript("""
create table metadata (name text, value text);
create table tiles (zoom_level integer, tile_column integer, tile_row integer, tile_data blob);
create unique index tile_index on tiles (zoom_level, tile_column, tile_row);
""")
for k, v in {"name": "Muestra SilvaTrack Medellin", "format": "png", "minzoom": "13", "maxzoom": "16",
             "bounds": f"{oeste},{sur},{este},{norte}", "type": "baselayer", "version": "1"}.items():
    db.execute("insert into metadata values (?,?)", (k, v))
total = 0
for z in range(13, 17):
    x0, y0 = tile(oeste, norte, z); x1, y1 = tile(este, sur, z)
    for x in range(x0, x1 + 1):
        for y in range(y0, y1 + 1):
            img = Image.new("RGB", (256, 256), ((x * 40) % 200 + 30, 120, (y * 60) % 200 + 30))
            d = ImageDraw.Draw(img); d.rectangle([0, 0, 255, 255], outline=(255, 255, 255), width=3)
            d.text((12, 110), f"z{z} x{x} y{y}", fill=(255, 255, 255))
            b = io.BytesIO(); img.save(b, "PNG")
            db.execute("insert into tiles values (?,?,?,?)", (z, x, 2 ** z - 1 - y, b.getvalue()))
            total += 1
db.commit(); print(total, "teselas")
