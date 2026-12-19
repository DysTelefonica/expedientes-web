# Sistema de diseño · Expedientes web

Fuente única: `src/web/styles.css` (3608 líneas; no hay Tailwind, ni tokens en otro fichero, ni biblioteca de componentes). Solo se registran valores presentes en ese fichero. Los tokens son propiedades personalizadas CSS; lo demás son literales que el CSS repite sin variable. Última sincronización: 2026-12-19 (los tokens no han cambiado; se han renumerado las líneas de origen y añadido la barra «Ver como», los componentes de la búsqueda en tres columnas y el alta de expediente).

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
| `--amb` | `#8a4b00` | Aviso, tipo Basado, empresa propia | `src/web/styles.css:12` |
| `--amb-t` | `#fff3dc` | Fondo tenue de aviso y empresa propia | `src/web/styles.css:13` |
| `--amb-b` | `#f0cd8e` | Borde de aviso y empresa propia | `src/web/styles.css:14` |
| `--grn` | `#05603a` | Correcto, en vigor | `src/web/styles.css:15` |
| `--grn-t` | `#e4f5ec` | Fondo tenue de correcto | `src/web/styles.css:16` |
| `--grn-b` | `#a6d9bf` | Borde de correcto | `src/web/styles.css:17` |
| `--blu` | `#0a4aa6` | Texto sobre azul tenue (chips, tipo Lote, opción marcada, barra `.fi-colocando`) | `src/web/styles.css:1031` |
| `--blu-t` | `#e6effd` | Fondo azul tenue (chips, opción marcada, nota, UTE) | `src/web/styles.css:1032` |
| `--blu-b` | `#b5ccf2` | Borde azul tenue, guías de jerarquía, marco UTE | `src/web/styles.css:1033` |
| `--vamb` | `#d99100` | Marco de suplantación («Ver como») | `src/web/styles.css:369` |

## Colores literales sin variable

Valores repetidos en `src/web/styles.css` que no tienen token. Se usan tal cual, no se inventan equivalentes.

| Valor | Uso | Fuente |
| --- | --- | --- |
| `#6d7b94` | Borde de controles de formulario (input, select, opciones `.seg`, `.fe-select`, `.fi-pop`) | `src/web/styles.css:338`, `:582`, `:648`, `:1488` |
| `#f6f8fc` | Fondo de cabecera/pie de diálogo, pie de tabla, bloque `.fi-ute` y `.ct-busca` | `src/web/styles.css:547`, `:1665`, `:1881` |
| `#f1f4fa` | Fondo de cabecera de tabla `.bj-tabla`, pestañas `.fi-tabs`, icono `.fi-eic`, cabecera de lista `.bq-lh` | `src/web/styles.css:1590`, `:1705`, `:1930`, `:2326` |
| `#fafbfd` | Fila par de tabla | `src/web/styles.css:1646`, `:2389` |
| `#eaf1fd` | Fila bajo el puntero (`.bj-tr:hover`, `.bq-lst`, `.fi-res`), fondo base de `.fi-hueco` | `src/web/styles.css:1649`, `:2392`, `:2929` |
| `#f6f9fe` | Fila de contexto de la búsqueda en columnas (cascada AM › Lote › Basado) | `src/web/styles.css:2395` |
| `#eef3fc` | Fondo al pasar sobre elementos del menú, `.ct-fila`, `.bq-tg` y botones fantasma | `src/web/styles.css:565`, `:1064`, `:2144` |
| `#e5e9f1` | Separador fino de filas y fondo de `.ct-id` | `src/web/styles.css:1632`, `:1742`, `:2735` |
| `#eceff5` | Fondo de insignia gris, contador `.fi-n` y botón deshabilitado | `src/web/styles.css:181`, `:707`, `:1787` |
| `#38465f` | Texto de insignia gris, contador `.fi-n` e icono `.fi-eic` | `src/web/styles.css:182`, `:1788`, `:1931` |
| `#dfe5f1` | Fondo del contador de lista `.bq-n` | `src/web/styles.css:2342` |
| `#23324f` | Texto de elementos del menú lateral | `src/web/styles.css:1060` |
| `#5b6985` | Texto de elementos de menú deshabilitados («Próximamente») | `src/web/styles.css:1071` |
| `#8a96ab` | Texto «sin dato» (`.nul`), borde de botón deshabilitado | `src/web/styles.css:710`, `:1656` |
| `#084298` | Botón primario al pasar el puntero | `src/web/styles.css:140` |
| `#c3d0ea` | Texto secundario sobre la cabecera oscura | `src/web/styles.css:225`, `:275` |
| `#2a4a8f` / `#5d7fc4` | Avatar: relleno / borde | `src/web/styles.css:282`, `:287` |
| `#2f7bf0` → `#0a58ca` | Degradado del logotipo (135°) | `src/web/styles.css:215` |
| `#b45f06` | Borde superior destacado de tarjeta e indicador `tr.flag` | `src/web/styles.css:771`, `:1237`, `:2857` |
| `#eaf6ee` | Fondo de confirmación en Cambiar Tipo (`.ct-ok`) | `src/web/styles.css:3097` |
| `#ffcf33` / `#2b1a00` / `#7a4a00` | Barra de suplantación «Ver como»: fondo / texto y botón / borde inferior | `src/web/styles.css:392`, `:393`, `:394` |
| `#ffe08a` | Hora sobre fondo `#2b1a00` en la barra «Ver como» | `src/web/styles.css:421`, `:487` |
| `#5c0d06` | Borde inferior de la barra «Actuar como» y texto de `.note.red` | `src/web/styles.css:401`, `:678` |
| `#46208f` / `#cdbcf3` | Texto / borde de insignia violeta (`.b-vio`, `.pav.adm`) | `src/web/styles.css:819`, `:820`, `:824`, `:825` |
| `#c9720c` | Celda y marca ámbar de línea de tiempo | `src/web/styles.css:1331`, `:1385` |
| `#5c3200` | Texto sobre aviso tenue (`.sensible`, `.rev`) | `src/web/styles.css:893`, `:899` |
| `#16a34a` | Punto del indicador de actualización (`.pulse`) | `src/web/styles.css:1123` |

## Tipografía

| Token | Valor | Uso | Fuente |
| --- | --- | --- | --- |
| `font-family` | `"Segoe UI", system-ui, -apple-system, Roboto, Arial, sans-serif` | Toda la interfaz (sin fuentes remotas) | `src/web/styles.css:29` |
| `font-family (mono)` | `ui-monospace, SFMono-Regular, Consolas, monospace` | Identificadores del catálogo (`.ct-id`) | `src/web/styles.css:2735` |

Escala observada: base `14px/1.45` (`body`); tablas de bandeja, búsqueda y ficha `13px`; `h1` de página `24px` (`.ph h1`), de cabecera de página `26px` (`.pagehd h1`); `h2` de sección `16px`; etiquetas de formulario `13.5px` en `600`; etiquetas de tabla y `eyebrow` `12px`/`11.5px` en `700`, mayúsculas, `letter-spacing` `0.4px`–`0.6px`; insignias `12px`/`11.5px` en `600`; pie y notas `12.5px`–`13px`. Cifras con `font-variant-numeric: tabular-nums` (`.num`). Fuente: `src/web/styles.css:29`, `:77`, `:100`, `:731`, `:1104`, `:1579`.

## Espaciado

| Token | Valor | Uso | Fuente |
| --- | --- | --- | --- |
| `--bh` | `0px` | Altura reservada de la barra superior de suplantación | `src/web/styles.css:368` |

Valores que repite el CSS sin variable: huecos de `4px`, `6px`, `8px`, `10px`, `12px`, `14px`, `16px`, `20px`; relleno de página `22px 32px` (`main`), `20px 28px 32px` (`.shell main`), `16px` en ≤900px; menú lateral `240px` de ancho con relleno `16px 12px`; cabecera `56px` de alto con relleno `0 24px`; alturas mínimas de control `32px` (mini y `.fe-select`), `36px` (botón), `38px` (campo y `.fi-hueco`), `40px` (menú y `.fi-tab`). Fuente: `src/web/styles.css:231`, `:292`, `:294`, `:1040`, `:1093`, `:1150`, `:113`, `:144`, `:1491`, `:1710`, `:2925`, `:3130`.

## Radios

| Token | Valor | Uso | Fuente |
| --- | --- | --- | --- |
| `--r` | `10px` | Tarjetas, paneles y `.fi-pop` | `src/web/styles.css:18`, `:2950` |
| `radius-control` | `8px` | Botones, campos, opciones `.seg`, elementos del menú, `.fi-arbol`, `.fi-ute`, `.fi-hueco` | `src/web/styles.css:119`, `:1844`, `:1880`, `:2919` |
| `radius-small` | `6px` | Foco, tipo (`.bq-tipo`), `.fe-select`; icono `.fi-eic` en `7px`; logotipo `8px` | `src/web/styles.css:62`, `:1927`, `:2453`, `:3130` |
| `radius-pill` | `999px` | Insignias, chips, contadores `.fi-n` | `src/web/styles.css:155`, `:1543`, `:1787` |
| `radius-dialog` | `14px` | Diálogos | `src/web/styles.css:521` |

## Sombras

| Token | Valor | Uso | Fuente |
| --- | --- | --- | --- |
| `--sh` | `0 1px 2px rgba(15, 27, 51, 0.08), 0 4px 14px rgba(15, 27, 51, 0.06)` | Tarjetas y paneles | `src/web/styles.css:19` |
| `shadow-hover` | `0 10px 22px rgba(15, 27, 51, 0.15)` | Tarjeta de panel al pasar el puntero | `src/web/styles.css:1247` |
| `shadow-popover` | `0 12px 32px rgba(15, 27, 51, 0.28)` | Buscador emergente de empresas (`.fi-pop`) | `src/web/styles.css:2962` |
| `shadow-dialog` | `0 24px 60px rgba(10, 31, 68, 0.4)` | Diálogos | `src/web/styles.css:522` |

## Movimiento

| Token | Valor | Uso | Fuente |
| --- | --- | --- | --- |
| `duration-ui` | `0.15s` | Transiciones de opacidad, transformación, color de separador y sombra | `src/web/styles.css:1229`, `:1473`, `:1572`, `:2148`, `:2295`, `:2527` |
| `duration-pulse` | `2.4s` | Indicador de actualización (`.pulse`, `@keyframes pl`) | `src/web/styles.css:1119`, `:1126` |
| `easing` | por defecto (`ease`); sin curvas propias | Todas las transiciones | `src/web/styles.css:1229` |
| `stagger` | no existe | — | `src/web/styles.css` |

`prefers-reduced-motion: reduce` desactiva la animación del diálogo, el pulso, las transiciones de tarjetas, del chevrón, del separador `.bq-sep` y de la carga de resultados (`src/web/styles.css:959`, `:1468`, `:2631`, `:3602`).

## Reglas de componentes

Todas con origen en `src/web/styles.css`.

- **Foco** (`:59`): `outline: 3px solid var(--pri); outline-offset: 2px; border-radius: 6px`; sobre la cabecera oscura, `.fi-colocando` y la barra «Ver como» el contorno es blanco.
- **Tarjeta `.card`** (`:107`): `--surface`, borde `1px solid --line`, radio `--r`, sombra `--sh`.
- **Botón `.btn`** (`:113`): alto mínimo `36px`, relleno `0 14px`, radio `8px`, borde `--line`, fondo blanco, peso `600`; al pasar el puntero, borde y texto `--pri`. `.btn.pri` (`:133`): fondo `--pri`, texto blanco, hover `#084298`. `.btn.mini`: `32px`, `13px`. Deshabilitado (`:125`): opacidad `0.7`.
- **Insignia `.badge`** (`:150`): píldora, `12px`/`600`, relleno `2px 9px`; variantes `b-red`, `b-amb`, `b-grn`, `b-blu` (fondo `-t`, texto base, borde `-b`) y `b-gry` (`#eceff5`, `#38465f`, `--line`). En tablas (`.bj-tabla .badge`, `:1651`) `11.5px` con relleno `0 8px`.
- **Chip `.chip`** (`:1537`): píldora de `30px`, fondo `--blu-t`, texto `--blu`, borde `--blu-b`, con botón de quitar de `24px`.
- **Campo y select** (`:1488`): borde `1px solid #6d7b94`, radio `8px`, alto `38px` (`32px` en `.bj-tam` y `.fe-select`), fondo blanco.
- **Opción segmentada `.seg label`** (`:640`): alto `36px`, borde `#6d7b94`, radio `8px`, `13.5px`/`600`; marcada: fondo `--blu-t`, borde `--pri`, texto `#0a4aa6`; foco con contorno de `--pri`. En `.bq-modo` (`:2065`) el botón de opción se oculta y la opción marcada se distingue por fondo y borde (`:2271`).
- **Cabecera `.top`** (`:231`): fondo `--navy`, texto blanco, `56px`, borde inferior `3px solid --pri`; marca con logotipo degradado de `30px`; avatar redondo de `34px` (`:278`); botón de iconos de `40px` (`:244`).
- **Marco de la página `.shell`** (`:1040`): rejilla `240px | 1fr`; `.shell main` con relleno `20px 28px 32px` (`:1093`); cabecera de página `.ph` (`:1096`: título `h1` `24px`, subtítulo `.ph-sub` en `--muted`, acciones a la derecha) e indicador de actualización `.fresh` + `.pulse` (`:1112`, `:1119`).
- **Menú lateral `.side` / `.sl`** (`:1045`, `:1053`): `240px`, fondo blanco, borde derecho `--line`; títulos de grupo `.eyebrow.sd-tit` (`:2025`); elemento de `40px`, radio `8px`, hover `#eef3fc`, activo (`aria-current`) fondo `--pri` y texto blanco; deshabilitado `.sl.off` (`:1070`) en `#5b6985` con subtítulo `.sl-t small` de `11px`/`600`; contador `.nb` rojo (`:1084`).
- **Barra de suplantación `.vbar` / `.marco`** (`:376`, `:386`): marco fijo de `4px` en `--vamb` («Ver como») o `--red` («Actuar como»); barra pegajosa de fondo `#ffcf33`, texto `#2b1a00`, borde inferior `3px solid #7a4a00`, `15px`; «Actuar como» sobre `--red` con texto blanco; hora `.vtx time` sobre `#2b1a00`; botón de salida `.vexit` (`:434`).
- **Tabla de bandeja `.bj-tabla`** (`:1579`): `13px`, cabecera fija con fondo `#f1f4fa`, texto `11.5px`/`700` mayúsculas en `--muted`, borde inferior `2px --line`; celdas `4px 7px` con borde `#e5e9f1`; fila par `#fafbfd`; hover `#eaf1fd` (`.bj-tr`, `:1642`).
- **Tipo `.bq-tipo`** (`:2448`): AM relleno `--navy` y texto blanco; C borde `--navy` y texto `--navy`; L `--blu-t`/`--blu`/`--blu-b`; B `--amb-t`/`--amb`/`--amb-b`; `11.5px`/`700`, radio `6px`.
- **Contadores `.bq-tally`** (`:2095`): `li` con borde `--line`, radio `8px`, fondo `#f6f8fc`, cifra `15px`; el total (`.bq-tot`, `:2113`) en `--navy` con texto blanco.
- **Criterios plegables `.bq-cp`** (`:2120`): cabecera con conmutador `.bq-tg` y resumen `.bq-resumen`; cuerpo `.bq-cpb` en rejilla de grupos `.bq-g` con leyenda en mayúsculas.
- **Tres columnas con peso `.bq-trio` / `.bq-lc` / `.bq-sep`** (`:2283`, `:2297`, `:2513`): listas de tarjeta con borde superior de `4px` (AM `--navy`, Lote `--blu`, Basado `--amb`), cabecera `.bq-lh` en `#f1f4fa` con contador `.bq-n`, tabla `.bq-lst` (`:2352`) de filas de `30px` con la fila seleccionada (`aria-selected`) en `--blu-t` y barra izquierda `4px` en `--pri`, la fila de contexto en `#f6f9fe` con barra `--blu-b`; separadores arrastrables `.bq-sep` de `12px`; pie `.bq-lf` en `#f6f8fc`; franja de selección `.bq-strip` (`:2538`) con borde izquierdo `4px --pri`.
- **Nota `.note`** (`:664`): fondo `--blu-t`, borde `--blu-b`, texto `#0a2f6b`, radio `8px`; variante `.red`.
- **Vacío `.empty`** (`:901`): relleno `22px`, centrado, texto `--muted`, título en `--ink`; en listas, `.bq-vac` (`:2480`).
- **Pestañas de ficha `.fi-tabs` / `.fi-tab`** (`:1700`, `:1709`): fondo `#f1f4fa`, borde inferior `--line`, pestaña activa (`aria-selected="true"`) en `--surface` con texto `--navy` y borde inferior `3px solid --pri`.
- **Árbol de empresas `.fi-arbol` / `.fi-nodo` / `.fi-ute`** (`:1842`, `:1896`, `:1877`): raíz `.fi-org` (`:1849`) con icono `.fi-eic.org` (`--navy`), guías `2px solid --line`, bloque `.fi-ute` con borde `2px solid --blu-b` y barra izquierda `6px solid --pri` sobre `#f6f8fc`; iconos `.fi-eic` (`:1922`, `28px`, radio `7px`), empresa propia `.fi-eic.propia` en `--amb-t`/`--amb-b`/`--amb`.
- **Edición de empresas `.fi-colocando` / `.fi-hueco` / `.fi-pop`** (`:2885`, `:2919`, `:2950`): barra fija `.fi-colocando` en `--blu` con texto blanco; huecos `.fi-hueco` con borde `2px dashed --pri` sobre `#eaf1fd` y hover sólido `--blu-t`; error `.fi-error` (`:2909`) en `--red-t`/`--red-b`; buscador emergente `.fi-pop` sobre `--surface` con borde `#6d7b94` y `shadow-popover`.
- **Catálogo de funciones y Cambiar Tipo `.ct-*`** (`:2639`, `:3045`): tarjetas `.ct-fn` (`:2707`) con barra lateral `6px` por estado (`--grn`, `--red`, `--amb`), identificador `.ct-id` (`:2733`) monoespaciado sobre `#e5e9f1`, buscador `.ct-busca` sobre `#f6f8fc`, confirmación `.ct-ok` (`:3092`) sobre `#eaf6ee`.
- **Pestaña Entidades editable `.fe-*`** (`:3124`): alta en línea `.fe-alta-inline` con selector `.fe-select` (`32px`, borde `#6d7b94`, radio `6px`), lista `.fe-lista` / `.fe-item` (`:3140`, `:3145`) con separador `#e5e9f1`, alta de responsables `.fe-resp-alta` (`:3165`) y anualidades `.fe-anual-alta` (`:3185`).
- **Catálogo de entidades `.en-cat` / `.en-lista`** (`:2039`, `:2044`): panel de catálogos pegajoso (`top: 12px`, relleno `12px`) a la izquierda de la lista, dentro de `.bq` (`:2030`, rejilla `320px | 1fr`, hueco `20px`), con elementos `.sl`.
- **Suministradores `.fs-*`** (`:3349`–`:3590`): tarjetas `.fs-card` (`:3359`) por rol con señal `.fs-role-cue`, botón de colocar `.fs-place-btn`, filtros `.fs-cat-filters` con buscador `.fs-search-*` y píldoras `.fs-pill`, catálogo `.fs-cat-list` / `.fs-cat-item` con asa `.fs-grip` y vacío `.fs-empty`.
- **Alta de expediente `.al-*`** (`:1962`): `.al-tipos` (rejilla flexible de `10px`, relleno `16px`), `.al-padre` (`margin: 0 0 8px`), `.al-creado` (rejilla con `gap: 8px`, relleno `16px`).
