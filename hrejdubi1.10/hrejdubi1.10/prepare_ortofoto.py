"""Vytvoří data/ortofoto.js z ortofoto_dubi.jpg (výstup build_dubi.py), aby hra fungovala i po dvojkliku na index.html.
Použití:  python prepare_ortofoto.py cesta\\k\\ortofoto_dubi.jpg      (potřebuje: pip install pillow)
Volitelně druhý parametr = největší rozměr v px (výchozí 2048; menší = rychlejší načítání na mobilu)."""
import sys, io, base64
from PIL import Image
src = sys.argv[1] if len(sys.argv) > 1 else 'ortofoto_dubi.jpg'
mx = int(sys.argv[2]) if len(sys.argv) > 2 else 2048
im = Image.open(src).convert('RGB'); im.thumbnail((mx, mx), Image.LANCZOS)
b = io.BytesIO(); im.save(b, 'JPEG', quality=82)
open('data/ortofoto.js', 'w').write('window.ORTO="data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode() + '";')
print('hotovo:', im.size, round(len(b.getvalue()) / 1e6, 2), 'MB -> data/ortofoto.js')
