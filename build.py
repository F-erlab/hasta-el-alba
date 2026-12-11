#!/usr/bin/env python3
"""Arma el juego en un solo archivo a partir de src/.

  python3 build.py        -> index.html (la versión que se publica)
  python3 build.py --dev  -> dev.html (igual, con acceso de prueba vía #prueba; no se publica)
"""
import glob, os, sys

R = os.path.dirname(os.path.abspath(__file__))
leer = lambda p: open(p, encoding='utf-8').read()
plantilla = leer(f'{R}/src/plantilla.html')
css = leer(f'{R}/src/estilos.css')
js = '\n'.join(leer(f) for f in sorted(glob.glob(f'{R}/src/js/*.js')))
dev = '--dev' in sys.argv
if dev:
    assert 'const TEST = false;' in js
    js = js.replace('const TEST = false;', "const TEST = location.hash === '#prueba';", 1)
salida = plantilla.replace('/*@@CSS@@*/', css).replace('/*@@JS@@*/', js)
destino = f"{R}/{'dev.html' if dev else 'index.html'}"
open(destino, 'w', encoding='utf-8').write(salida)
print('Listo:', os.path.relpath(destino, R), f'({len(salida) // 1024} KB)')
