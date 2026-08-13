# Portfolio profesional de Iker Pintado García

Sitio estático bilingüe construido con Astro para presentar la trayectoria, el trabajo y los proyectos personales de Iker Pintado García.

No es una copia del CV en HTML. La portada ofrece una lectura rápida, mientras que las páginas de experiencia y proyectos aportan contexto sin publicar detalles internos innecesarios.

## Vista previa

![Portada del portfolio](docs/preview-home.png)

Las capturas de referencia de escritorio, móvil y experiencia se encuentran en `docs/`. El contenido visual del proyecto sigue siendo HTML y CSS; estas imágenes no se utilizan para construir la interfaz.

## Características

- Español e inglés bajo `/es/` y `/en/`.
- Diseño editorial-corporativo con tema claro predeterminado y modo oscuro.
- Navegación multipágina completamente estática.
- CV descargable con fallback por idioma configurable.
- Contenido principal disponible sin JavaScript.
- SEO básico, Open Graph, datos estructurados, `hreflang`, sitemap y `robots.txt`.
- Accesibilidad: navegación por teclado, foco visible, enlace para saltar al contenido y respeto a `prefers-reduced-motion`.
- Despliegue automático en GitHub Pages mediante GitHub Actions.
- Rutas y recursos compatibles tanto con un dominio propio como con el subdirectorio de un repositorio de GitHub Pages.

## Tecnología

- Astro 7
- TypeScript
- CSS propio
- Contenido local en JSON
- GitHub Actions
- GitHub Pages

No se utiliza framework de interfaz, CMS, base de datos ni backend.

## Puesta en marcha

Requisitos:

- Node.js 22.12 o superior, usando una versión par compatible. El workflow de GitHub utiliza Node.js 24.
- npm 10 o superior.

```bash
npm install
npm run dev
```

La web quedará disponible en la dirección local que muestre Astro.

Después de la primera instalación, conviene añadir el `package-lock.json` generado al repositorio para fijar también las dependencias transitivas. El workflow puede hacer su primer despliegue sin ese archivo y desactiva expresamente la caché de npm que depende de un lockfile.

Compilación de producción:

```bash
npm run build
npm run preview
```

Validación de contenido, traducciones, fallbacks de CV y privacidad básica:

```bash
npm run validate
```

## Estructura principal

```text
src/
  components/          Componentes visuales reutilizables
  data/
    content/es.json    Contenido en español
    content/en.json    Contenido en inglés
    site.json          Configuración general y fecha editorial
    resumes.json       PDFs y fallbacks por idioma
  layouts/             Layout global, metadatos, cabecera y footer
  pages/               Rutas estáticas de Astro
  styles/global.css    Sistema visual completo
  utils/               Rutas, fechas, CV y datos estructurados
public/
  documents/           PDFs descargables
  favicon.svg
  og-default.png
scripts/
  sync-profile-date.mjs
  update-profile-date.mjs
  validate-content.mjs
docs/                   Capturas de referencia visual
```

## Editar el contenido

Los textos de la web se mantienen en:

- `src/data/content/es.json`
- `src/data/content/en.json`

Ambos archivos comparten la misma estructura. Las experiencias, proyectos, tecnologías, formación y textos de página se modifican desde ahí.

La configuración general está en `src/data/site.json`:

```json
{
  "profileUpdated": "2026-07-27",
  "showAcademicDetails": false
}
```

`showAcademicDetails` permite mostrar u ocultar la nota media y las matrículas sin borrar esos datos del proyecto.

### Actualizar la fecha editorial

Durante `npm run build`, el proyecto consulta el historial de Git y utiliza la fecha del último commit que haya modificado `src/data/content/`, `site.json` o `resumes.json`. Un cambio exclusivamente visual no altera la fecha pública.

Cuando el proyecto no tenga historial Git disponible, conserva la fecha configurada. También puede actualizarse manualmente:

```bash
npm run profile:update
```

Este comando escribe la fecha actual de `Europe/Madrid` en `src/data/site.json`.

## Configurar los CV por idioma

Los documentos se definen en `src/data/resumes.json`:

```json
{
  "default": "en",
  "locales": {
    "es": {
      "file": null,
      "fallback": "en"
    },
    "en": {
      "file": "/documents/cv-iker-pintado-en.pdf",
      "fallback": null
    }
  }
}
```

Para añadir el PDF en español:

1. Copiarlo a `public/documents/cv-iker-pintado-es.pdf`.
2. Cambiar `file` de `es` a `/documents/cv-iker-pintado-es.pdf`.

El botón de descarga de cada idioma resolverá automáticamente el documento disponible o su fallback.

## Añadir otro idioma

1. Duplicar uno de los archivos de `src/data/content/` y traducirlo.
2. Añadir el código del idioma a `src/data/site.json`.
3. Ampliar el tipo `Locale` y el mapa de contenido en `src/data/content.ts`.
4. Añadir el idioma a los selectores de `src/components/Header.astro`.
5. Añadir las etiquetas de idioma y locale de Open Graph necesarias en `BaseLayout.astro`.

Las páginas dinámicas ya generan una versión estática para cada locale configurado.

## Fotografía

La primera versión utiliza un monograma editorial en lugar de una fotografía, por lo que el diseño no depende de una imagen personal.

Para incorporar una foto posteriormente:

1. Guardar una imagen optimizada en `public/images/`.
2. Actualizar `portrait.src` en `src/data/site.json`.
3. Sustituir o ampliar `MonogramPanel.astro` para mostrar la imagen cuando exista y mantener el monograma como fallback.

## Capturas de Gymgoals

El teléfono que aparece en la web es una representación conceptual construida con HTML y CSS. Está etiquetado como tal. Puede sustituirse por capturas reales sin cambiar la estructura de la página.

## Despliegue en GitHub Pages

El workflow está incluido en `.github/workflows/deploy.yml` y sigue el flujo de artefactos recomendado por GitHub Pages para generadores estáticos.

1. Crear un repositorio y subir el proyecto a la rama `main`.
2. En GitHub, abrir `Settings` → `Pages`.
3. Elegir `GitHub Actions` como origen de publicación.
4. Hacer push a `main` o lanzar manualmente el workflow.

La configuración de Astro detecta `GITHUB_REPOSITORY` durante la acción:

- Si el repositorio se llama `<usuario>.github.io`, usa la raíz `/`.
- En un repositorio de proyecto, calcula automáticamente `/<nombre-del-repositorio>` como `base`.

Con una cuenta GitHub Free, GitHub Pages está disponible para repositorios públicos. Un repositorio privado requiere un plan que lo permita.

Documentación oficial:

- Astro y GitHub Pages: https://docs.astro.build/en/guides/deploy/github/
- Workflows de GitHub Pages: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages

### Dominio propio

Para usar un dominio propio, define estas variables durante la compilación:

```text
SITE_URL=https://www.ejemplo.com
BASE_PATH=/
```

Después configura el dominio en GitHub Pages y, si procede, añade un archivo `public/CNAME` con el dominio.

## Privacidad y ambigüedad deliberada

La web no publica teléfono, correo, repositorios privados ni diagramas internos. Las descripciones priorizan propósito, responsabilidad y contexto. Los detalles de infraestructura se mantienen deliberadamente genéricos cuando no aportan valor a la presentación pública.

## Enlaces configurados

- LinkedIn: definido en `src/data/site.json`.
- Gymgoals en Google Play: definido en `src/data/site.json`.

## Licencia y uso

El contenido personal y profesional pertenece a Iker Pintado García. El código puede adaptarse para el mantenimiento de este portfolio, pero los textos, datos y materiales personales no deben reutilizarse como plantilla de identidad de terceros.
