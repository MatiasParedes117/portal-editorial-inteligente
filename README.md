# Meridiano · Portal editorial inteligente

Portal editorial construido con **Astro 7**, **Tailwind CSS 4.3** y **TypeScript**. El catálogo
(artículos, autores, categorías, etiquetas y colecciones) se alimenta de archivos JSON locales que
simulan una API externa; no hay base de datos ni servicios en tiempo de ejecución.

## Comandos

```bash
npm install       # instalar dependencias
npm run dev       # servidor de desarrollo (http://localhost:4321)
npm run build     # compilar el sitio estático en dist/
npm run preview   # previsualizar el build
npm run check     # comprobaciones de TypeScript / Astro
```

Requiere Node.js >= 22.

## Rutas

| Ruta | Descripción |
| --- | --- |
| `/` | Catálogo público: búsqueda, filtros combinables y contador de resultados. Solo muestra artículos `published`. |
| `/articulos/[slug]` | Detalle del artículo, ficha, etiquetas y artículos relacionados. |
| `/autores`, `/autores/[slug]` | Directorio de firmas y artículos publicados por autor. |
| `/colecciones`, `/colecciones/[slug]` | Series editoriales con su curador y sus artículos. |
| `/archivo` | Sala de consulta de borradores y archivados (filtro por estado, `noindex`). |

## Datos

`src/data/` contiene las cinco entidades con relaciones por ID:

- `articles.json`: 24 artículos (18 publicados, 4 borradores, 2 archivados) con autor, categoría,
  etiquetas, colección, estado, fechas y relacionados.
- `authors.json` (8), `categories.json` (6), `tags.json` (16), `collections.json` (5).

`src/lib/articles.ts` valida al compilar que todos los IDs referenciados existan, que no haya slugs
duplicados y que las fechas sean coherentes con el estado. `src/lib/filters.ts` concentra la lógica
de búsqueda y filtros; `src/lib/relations.ts`, la resolución de relaciones.

## Navegación dinámica

El `MainLayout` incluye `ClientRouter` (`astro:transitions`), por lo que la navegación entre
secciones ocurre con View Transitions: el encabezado y la navegación persisten y solo se actualiza
el contenido principal. Los filtros y búsquedas son client-side (actualizan solo el catálogo y la
URL) y la navegación Atrás/Adelante del navegador restaura la sección y los filtros.

El catálogo se renderiza completo en el build y `src/scripts/catalog-filters.ts` aplica búsqueda
(insensible a tildes), autor, categoría, etiquetas (se exigen todas) y estado en el navegador. El
estado vive en la URL (`q`, `autor`, `categoria`, `etiqueta`, `estado`), por lo que los enlaces
compartidos desde etiquetas y categorías restauran los filtros. Sin JavaScript los formularios usan
`GET`, pero el filtrado en vivo requiere JS (se avisa con `<noscript>`).

## Estructura

```
src/
  components/   Header, Footer, ArticleCard, ArticleGrid, FilterPanel, SearchBar,
                RelatedArticles, StatusBadge
  data/         articles, authors, categories, tags, collections (.json)
  layouts/      MainLayout
  lib/          types, articles (carga + validación), filters, relations, format
  pages/        index, archivo, articulos/[slug], autores/*, colecciones/*
  scripts/      catalog-filters (filtrado en cliente + sincronización de URL)
  styles/       global.css (tema Tailwind v4)
public/covers/  Portadas SVG generadas para los 24 artículos
```

Las portadas son SVG locales para no depender de imágenes externas.
