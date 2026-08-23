# Guía de mantenimiento

Esta guía cubre las tareas habituales sin necesidad de conocer Astro.

## Regla principal

La mayoría de los cambios se hacen en archivos JSON dentro de `src/data/`. No edites componentes `.astro` para actualizar textos, puestos, proyectos, idiomas o enlaces.

Antes de publicar un cambio, ejecuta:

```bash
npm run validate
npm run build
```

## Cambiar textos

- Español: `src/data/content/es.json`
- Inglés: `src/data/content/en.json`

Busca la sección correspondiente:

- `home`: portada.
- `experiences`: puestos de trabajo.
- `projects`: proyectos personales.
- `experiencePage`, `projectsPage`: textos de cada página.
- `skills`: tecnologías.
- `education` y `courses`: formación.

No cambies los `id` de experiencias o proyectos en un único idioma. Deben coincidir en todos.

## Añadir una experiencia

1. Abre `src/data/content/es.json`.
2. Duplica un objeto de la lista `experiences`.
3. Cambia su `id` por uno único, usando minúsculas y guiones.
4. Actualiza fechas, textos, tecnologías y el valor `featured`.
5. Repite el mismo objeto, con el mismo `id` y posición, en cada idioma.
6. Ejecuta `npm run validate`.

`featured: true` da más protagonismo al puesto en la portada. No convierte el puesto en proyecto personal.

## Añadir un proyecto

El procedimiento es el mismo dentro de la lista `projects` de cada archivo de idioma.

Gymgoals tiene además una página propia. Un proyecto nuevo aparecerá en los listados sin necesidad de crear otra ruta. Crear una página individual adicional sí requiere un archivo Astro.

## Añadir un idioma con un comando

Ejemplo para francés:

```bash
npm run locale:add -- --code=fr --label=Français --from=es --date-locale=fr-FR --og-locale=fr_FR
```

Parámetros:

- `--code`: código usado en la URL y en el nombre del JSON.
- `--label`: nombre mostrado en el dropdown.
- `--from`: idioma que se copiará como plantilla.
- `--short`: etiqueta corta opcional; por defecto usa el código en mayúsculas.
- `--html-lang`: atributo HTML opcional; por defecto usa `code`.
- `--date-locale`: locale usado para formatear fechas.
- `--og-locale`: locale de Open Graph.

Después:

1. Traduce `src/data/content/<codigo>.json`.
2. Revisa el nuevo objeto de `src/data/site.json`.
3. Revisa el fallback del CV en `src/data/resumes.json`.
4. Añade una traducción de `location` y `portrait.alt` si la necesitas; si falta, se usa el idioma predeterminado.
5. Ejecuta `npm run validate`.

El dropdown, las rutas, `hreflang`, Open Graph y el sitemap se actualizan automáticamente.

## Añadir un idioma manualmente

1. Copia `src/data/content/es.json` a `src/data/content/fr.json`.
2. Añade un objeto a `locales` en `src/data/site.json`:

```json
{
  "code": "fr",
  "label": "Français",
  "shortLabel": "FR",
  "htmlLang": "fr",
  "dateLocale": "fr-FR",
  "ogLocale": "fr_FR"
}
```

3. Añade una entrada `fr` en `src/data/resumes.json`.
4. Traduce el nuevo JSON.
5. Ejecuta `npm run validate`.

No hay que tocar `content.ts`, la cabecera, el layout ni las páginas.

## Cambiar la paleta

Las variables principales están al principio de `src/styles/global.css`:

- `--bg`: fondo.
- `--surface`: paneles.
- `--text`: texto principal.
- `--accent`: verde principal.
- `--accent-strong`: verde oscuro.
- `--accent-soft`: fondos verdes suaves.
- `--panel-dark`: secciones oscuras.
- `--hero-panel`: panel visual de portada.

Hay un bloque equivalente para el modo oscuro.

## Añadir una fotografía

1. Guarda la imagen en `public/images/`, preferiblemente en WebP o AVIF.
2. En `src/data/site.json`, cambia:

```json
"portrait": {
  "src": "/images/iker.webp",
  "alt": {
    "es": "Retrato de Iker Pintado García",
    "en": "Portrait of Iker Pintado García"
  }
}
```

Para volver a la composición abstracta, usa `"src": null`.

## Cambiar enlaces públicos

Edita `src/data/site.json`:

- `linkedin`
- `googlePlay`

## Cambiar o añadir un CV

1. Copia el PDF a `public/documents/`.
2. Edita `src/data/resumes.json`.
3. Usa una ruta que empiece por `/documents/`.
4. Ejecuta `npm run validate`.

## Actualizar la fecha visible

Manual:

```bash
npm run profile:update
```

En una compilación con historial Git, `npm run build` ajusta la fecha según los últimos cambios de contenido.

## Previsualizar desde WebStorm

Crea una configuración npm con:

- Command: `run`
- Script: `dev`

Después usa el botón verde **Run**. Astro recarga la página al guardar cambios.
