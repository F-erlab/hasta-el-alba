# Hasta el alba

Juego de supervivencia con criaturas de la mitología guaraní. Funciona sin conexión y se instala como app desde el navegador.

Página: https://f-erlab.github.io/hasta-el-alba/

## Cómo está armado

El código fuente está en `src/`. El archivo `index.html` se genera a partir de él: no lo edites a mano.

| Archivo | Qué contiene |
|---|---|
| `src/plantilla.html` | Estructura de la página |
| `src/estilos.css` | Estilos de los menús y del marcador |
| `src/js/01-utilidades.js` … `14-ciclo.js` | El juego, por secciones (el número indica el orden en que se unen) |
| `sw.js` | Guarda el juego en el teléfono para usarlo sin conexión |
| `manifest.webmanifest` | Nombre, íconos y capturas para instalar la app |

## Después de cambiar algo en `src/`

```
python3 build.py         # genera index.html (la versión publicada)
python3 build.py --dev   # genera dev.html, con acceso de prueba vía #prueba
```

Cada vez que se publique un cambio, subí también el número de versión en `sw.js` (`hasta-el-alba-vN`) para que los teléfonos descarguen la versión nueva.
