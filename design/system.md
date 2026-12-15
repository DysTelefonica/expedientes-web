# Sistema de diseño · Expedientes web

Fuente única: `src/web/styles.css` (2469 líneas; no hay Tailwind, ni tokens en otro fichero, ni biblioteca de componentes). Solo se registran valores presentes en ese fichero. Los tokens son propiedades personalizadas CSS; lo demás son literales que el CSS repite sin variable.

## Colores (tokens)

| Token | Valor | Uso | Fuente |
| --- | --- | --- | --- |
| `--bg` | `#eef1f6` | Fondo de página | `src/web/styles.css:2` |
| `--surface` | `#fff` | Fondo de tarjetas y paneles | `src/web/styles.css:3` |
| `--ink` | `#0f1b33` | Texto principal | `src/web/styles.css:4` |
| `--muted` | `#4a5873` | Texto secundario, etiquetas, cabeceras de tabla | `src/web/styles.css:5` |
| `--line` | `#d5dbe6` | Bordes y separadores | `src/web/styles.css:6` |
| `--navy` | `#0a1f44` | Cabecera de la aplicación, títulos, tipo AM | `src/web/styles.css:7` |
| `--pri` | `#0a58ca` | Acción primaria, enlaces, foco, elemento activo del menú | `src/web/styles.css:8` |
| `--red` | `#b42318` | Error, peligro, contador de avisos | `src/web/styles.css:9` |
| `--red-t` | `#fdeceb` | Fondo tenue de error | `src/web/styles.css:10` |
| `--red-b` | `#f3b9b3` | Borde de error | `src/web/styles.css:11` |
| `--amb` | `#8a4b00` | Aviso, tipo Basado | `src/web/styles.css:12` |
| `--amb-t` | `#fff3dc` | Fondo tenue de aviso | `src/web/styles.css:13` |
| `--amb-b` | `#f0cd8e` | Borde de aviso | `src/web/styles.css:14` |
| `--grn` | `#05603a` | Correcto, en vigor | `src/web/styles.css:15` |
| `--grn-t` | `#e4f5ec` | Fondo tenue de correcto | `src/web/styles.css:16` |
| `--grn-b` | `#a6d9bf` | Borde de correcto | `src/web/styles.css:17` |
| `--blu` | `#0a4aa6` | Texto sobre azul tenue (chips, tipo Lote, opción marcada) | `src/web/styles.css:1026` |
| `--blu-t` | `#e6effd` | Fondo azul tenue (chips, opción marcada, nota) | `src/web/styles.css:1027` |
| `--blu-b` | `#b5ccf2` | Borde azul tenue, guías de jerarquía | `src/web/styles.css:1028` |
| `--vamb` | `#d99100` | Marco de suplantación («Ver como») | `src/web/styles.css:364` |

## Colores literales sin variable

Valores repetidos en `src/web/styles.css` que no tienen token. Se usan tal cual, no se inventan equivalentes.

| Valor | Uso | Fuente |
| --- | --- | --- |
| `#6d7b94` | Borde de controles de formulario (input, select, opciones `.seg`) | `src/web/styles.css:333`, `:1481` |
| `#f6f8fc` | Fondo de cabecera/pie de diálogo y de pie de tabla | `src/web/styles.css:542`, `:1660` |
| `#f1f4fa` | Fondo de cabecera de tabla `.bj-tabla`, sección `.bq-sect` | `src/web/styles.css:1585`, `:2047` |
| `#fafbfd` | Fila par de tabla | `src/web/styles.css:1641` |
| `#eaf1fd` | Fila bajo el puntero (`.bj-tr:hover`) | `src/web/styles.css:1644` |
| `#f6f9fe` | Fila de jerarquía bajo el puntero (`.bq-row:hover`) | `src/web/styles.css:2080` |
| `#eef3fc` | Fondo al pasar sobre elementos del menú y botones fantasma | `src/web/styles.css:1059` |
| `#e5e9f1` | Separador fino de filas | `src/web/styles.css:1627` |
| `#eceff5` | Fondo de insignia gris y de botón deshabilitado | `src/web/styles.css:181` |
| `#38465f` | Texto de insignia gris | `src/web/styles.css:182` |
| `#dfe5f1` | Fondo del contador de sección | `src/web/styles.css:2058` |
| `#23324f` | Texto de elementos del menú lateral | `src/web/styles.css:1055` |
| `#5b6985` | Texto de elementos de menú deshabilitados («Próximamente») | `src/web/styles.css:1066` |
| `#8a96ab` | Texto «sin dato» (`.nul`), borde de botón deshabilitado | `src/web/styles.css:705` |
| `#084298` | Botón primario al pasar el puntero | `src/web/styles.css:140` |
| `#c3d0ea` | Texto secundario sobre la cabecera oscura | `src/web/styles.css:220` |
| `#2a4a8f` / `#5d7fc4` | Avatar: relleno / borde | `src/web/styles.css:277` |
| `#2f7bf0` → `#0a58ca` | Degradado del logotipo (135°) | `src/web/styles.css:210` |

## Tipografía

| Token | Valor | Uso | Fuente |
| --- | --- | --- | --- |
| `font-family` | `"Segoe UI", system-ui, -apple-system, Roboto, Arial, sans-serif` | Toda la interfaz (sin fuentes remotas) | `src/web/styles.css:29` |
| `font-family (mono)` | `ui-monospace, SFMono-Regular, Consolas, monospace` | Identificadores del catálogo (`.ct-id`) | `src/web/styles.css:2330` |

Escala observada: base `14px/1.45` (`body`); tablas de bandeja y búsqueda `13px`; `h1` de página `24px` (`.ph h1`), de cabecera de página `26px` (`.pagehd h1`); `h2` de sección `16px`; etiquetas de formulario `13.5px` en `600`; etiquetas de tabla y `eyebrow` `12px`/`11.5px` en `700`, mayúsculas, `letter-spacing` `0.4px`–`0.6px`; insignias `12px`/`11.5px` en `600`; pie y notas `12.5px`–`13px`. Cifras con `font-variant-numeric: tabular-nums` (`.num`). Fuente: `src/web/styles.css:29`, `:100`, `:150`, `:1574`.

## Espaciado

No hay tokens de espaciado. Valores que repite el CSS: huecos de `4px`, `6px`, `8px`, `10px`, `12px`, `14px`, `16px`, `20px`; relleno de página `22px 32px` (`main`), `20px 28px 32px` (`.shell main`), `16px` en ≤900px; menú lateral `240px` de ancho con relleno `16px 12px`; cabecera `56px` de alto con relleno `0 24px`; alturas mínimas de control `32px` (mini), `36px` (botón), `38px` (campo), `40px` (menú). Fuente: `src/web/styles.css:226`, `:287`, `:1088`, `:1040`, `:113`, `:143`.

## Radios

| Token | Valor | Uso | Fuente |
| --- | --- | --- | --- |
| `--r` | `10px` | Tarjetas y paneles | `src/web/styles.css:18` |
| `radius-control` | `8px` | Botones, campos, opciones `.seg`, elementos del menú | `src/web/styles.css:119` |
| `radius-small` | `6px` | Foco, tipo (`.bq-tipo`), logotipo `8px` | `src/web/styles.css:62`, `:2163` |
| `radius-pill` | `999px` | Insignias, chips, contadores | `src/web/styles.css:155` |
| `radius-dialog` | `14px` | Diálogos | `src/web/styles.css:516` |

## Sombras

| Token | Valor | Uso | Fuente |
| --- | --- | --- | --- |
| `--sh` | `0 1px 2px rgba(15, 27, 51, 0.08), 0 4px 14px rgba(15, 27, 51, 0.06)` | Tarjetas y paneles | `src/web/styles.css:19` |
| `shadow-hover` | `0 10px 22px rgba(15, 27, 51, 0.15)` | Tarjeta de panel al pasar el puntero | `src/web/styles.css:1242` |
| `shadow-dialog` | `0 24px 60px rgba(10, 31, 68, 0.4)` | Diálogos | `src/web/styles.css:517` |

## Movimiento

| Token | Valor | Uso | Fuente |
| --- | --- | --- | --- |
| `duration-ui` | `0.15s` | Transiciones de opacidad, transformación y sombra | `src/web/styles.css:1224`, `:1567`, `:2129` |
| `duration-pulse` | `2.4s` | Indicador de actualización (`.pulse`, `@keyframes pl`) | `src/web/styles.css:1114` |
| `easing` | por defecto (`ease`); sin curvas propias | Todas las transiciones | `src/web/styles.css:1224` |
| `stagger` | no existe | — | `src/web/styles.css` |

`prefers-reduced-motion: reduce` desactiva la animación del diálogo, el pulso, las transiciones de tarjetas, del chevrón y de la carga de resultados (`src/web/styles.css:954`, `:1463`, `:2227`).

## Reglas de componentes

Todas con origen en `src/web/styles.css`.

- **Foco** (`:59`): `outline: 3px solid var(--pri); outline-offset: 2px; border-radius: 6px`; sobre la cabecera oscura el contorno es blanco.
- **Tarjeta `.card`** (`:107`): `--surface`, borde `1px solid --line`, radio `--r`, sombra `--sh`.
- **Botón `.btn`** (`:113`): alto mínimo `36px`, relleno `0 14px`, radio `8px`, borde `--line`, fondo blanco, peso `600`; al pasar el puntero, borde y texto `--pri`. `.btn.pri`: fondo `--pri`, texto blanco, hover `#084298`. `.btn.mini`: `32px`, `13px`. Deshabilitado: opacidad `0.7`.
- **Insignia `.badge`** (`:150`): píldora, `12px`/`600`, relleno `2px 9px`; variantes `b-red`, `b-amb`, `b-grn`, `b-blu` (fondo `-t`, texto base, borde `-b`) y `b-gry` (`#eceff5`, `#38465f`, `--line`).
- **Chip `.chip`** (`:1532`): píldora de `30px`, fondo `--blu-t`, texto `--blu`, borde `--blu-b`, con botón de quitar de `24px`.
- **Campo y select** (`:1481`): borde `1px solid #6d7b94`, radio `8px`, alto `38px` (`32px` en `.bj-tam`), fondo blanco.
- **Opción segmentada `.seg label`** (`:635`): alto `36px`, borde `#6d7b94`, radio `8px`, `13.5px`/`600`; marcada: fondo `--blu-t`, borde `--pri`, texto `#0a4aa6`; foco con contorno de `--pri`.
- **Cabecera `.top`** (`:226`): fondo `--navy`, texto blanco, `56px`, borde inferior `3px solid --pri`; marca con logotipo degradado de `30px`; avatar redondo de `34px`; botón de iconos de `40px`.
- **Menú lateral `.side` / `.sl`** (`:1040`, `:1048`): `240px`, fondo blanco, borde derecho `--line`; elemento de `40px`, radio `8px`, hover `#eef3fc`, activo (`aria-current`) fondo `--pri` y texto blanco; deshabilitado `.sl.off` en `#5b6985` con subtítulo `.sl-t small` de `11px`/`600`; contador `.nb` rojo.
- **Tabla de bandeja `.bj-tabla`** (`:1574`): `13px`, cabecera fija con fondo `#f1f4fa`, texto `11.5px`/`700` mayúsculas en `--muted`, borde inferior `2px --line`; celdas `4px 7px` con borde `#e5e9f1`; fila par `#fafbfd`; hover `#eaf1fd`.
- **Tipo `.bq-tipo`** (`:2158`): AM relleno `--navy` y texto blanco; C borde `--navy` y texto `--navy`; L `--blu-t`/`--blu`/`--blu-b`; B `--amb-t`/`--amb`/`--amb-b`; `11.5px`/`700`, radio `6px`.
- **Contadores `.bq-tally`** (`:1997`): `li` con borde `--line`, radio `8px`, fondo `#f6f8fc`, cifra `15px`; el total en `--navy` con texto blanco.
- **Nota `.note`** (`:659`): fondo `--blu-t`, borde `--blu-b`, texto `#0a2f6b`, radio `8px`; variante `.red`.
- **Vacío `.empty`** (`:896`): relleno `22px`, centrado, texto `--muted`, título en `--ink`.
- **Jerarquía de filas** (`.bq-hijos`, `:2064`): guía izquierda `2px` en `--blu-b`.
