"""Nastaví místo startu hry (např. kruháč). Zadej GPS souřadnice: pravý klik na mapě (mapy.cz / Google Maps) -> zkopíruj.
Použití:  python set_spawn.py 50.6812 13.7889      (potřebuje: pip install pyproj)
Vytvoří data/spawn.js. Hru pak stačí obnovit v prohlížeči."""
import sys
from pyproj import Transformer
lat, lon = float(sys.argv[1].replace(',', '.')), float(sys.argv[2].replace(',', '.'))
OX, OY = -777898.1622320216, -972047.5866325218   # střed modelu v S-JTSK
X, Y = Transformer.from_crs(4326, 5514, always_xy=True).transform(lon, lat)
x, z = X - OX, -(Y - OY)
open('data/spawn.js', 'w').write('window.SPAWN={x:%.1f,z:%.1f};' % (x, z))
print('start nastaven: x=%.1f z=%.1f (musí ležet v mapě, cca |x|<900, |z|<1650)' % (x, z))
