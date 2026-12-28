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
| `src/js/08b-lugares.js` | Lo propio de cada lugar: agua, copas y claros, columnas, estampidas y tierra removida |
| `src/js/08c-jefes.js` | La mecánica propia de cada jefe y sus avisos |
| `src/js/10b-encuentros.js` | Almacén, tragamonedas y Pombero: productos, precios, premios y horarios |
| `src/js/11d-tienda.js` | Tienda del menú: Mejoras, Herrería y Provista, con sus precios |
| `src/js/11b-ruta.js` | Ruta del alba: departamentos, retos y estrellas |
| `src/js/11c-top.js` | Top de jugadores en línea |
| `src/js/11h-encargos.js` | Encargos del día: pedidos, metas y premios |
| `src/js/11i-patio.js` | Menú principal: el patio del rancho |
| `src/js/11j-pausa.js` | Pausa: el tablero que sube desde abajo |
| `supabase/top.sql` | Tabla y funciones del Top en Supabase |
| `sw.js` | Guarda el juego en el teléfono para usarlo sin conexión |
| `manifest.webmanifest` | Nombre, íconos y capturas para instalar la app |

## Después de cambiar algo en `src/`

```
python3 build.py         # genera index.html (la versión publicada)
python3 build.py --dev   # genera dev.html, con acceso de prueba vía #prueba
```

Cada vez que se publique un cambio, subí también el número de versión en `sw.js` (`hasta-el-alba-vN`) para que los teléfonos descarguen la versión nueva.
