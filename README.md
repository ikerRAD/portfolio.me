# Professional Portfolio of Iker Pintado García

Multilingual static website built with Astro to present the professional background, work and personal projects of Iker Pintado García.

It is not an HTML copy of the CV. The homepage provides a quick overview, while the experience and projects pages add context without publishing unnecessary internal details.

## Preview

![Portfolio homepage](docs/preview-home.png)

## Technology

- Astro 7
- TypeScript
- Custom CSS
- Local JSON content

No UI framework, CMS, database or backend is used.

## Getting started

Requirements:

- Node.js 22.12 or higher.
- npm 10 or higher.

```bash
npm install
npm run dev
```

The website will be available at the local address shown by Astro, normally `http://localhost:4321/`.

Production build:

```bash
npm run build
npm run preview
```

Validation of content, languages, CV fallbacks and basic privacy:

```bash
npm run validate
```

## Running it with the WebStorm Run button

Create a configuration once:

1. `Run` → `Edit Configurations…`.
2. `+` → `npm`.
3. Select this project's `package.json`.
4. Under `Command`, choose `run`.
5. Under `Scripts`, enter `dev`.
6. Save the configuration with a name such as `Portfolio`.

You will then be able to start the website using the green **Run** button.

## Main structure

```text
src/
  components/          Reusable visual components
  data/
    content/*.json     One content file per language
    content.ts         Automatic language discovery
    site.json          General configuration and available languages
    resumes.json       PDFs and fallbacks by language
    README.md          Quick guide for editing data
  layouts/             Global layout, metadata, header and footer
  pages/               Static Astro routes
  styles/              Complete visual system
  utils/               Routes, dates, CV and structured data
public/
  documents/           Downloadable PDFs
  favicon.svg
  og-default.png
scripts/
  add-locale.mjs
  sync-profile-date.mjs
  update-profile-date.mjs
  validate-content.mjs
docs/
  GUIA-MANTENIMIENTO.md
```

## Editing content without touching Astro

The texts live in:

- `src/data/content/*.json`

Experiences, projects, technologies, education and page texts are edited there. Both files must keep the same structure and identifiers.

General configuration is stored in `src/data/site.json`. CVs are configured in `src/data/resumes.json`.

The step-by-step guide is available at [`docs/GUIA-MANTENIMIENTO.md`](docs/GUIA-MANTENIMIENTO.md).

## Adding another language

The project automatically discovers language files. There is no need to edit `Header.astro`, `BaseLayout.astro`, TypeScript types or routes.

The easiest way is to use the included helper:

```bash
npm run locale:add -- --code=fr --label=Français --from=es --date-locale=fr-FR --og-locale=fr_FR
```

The command:

1. Creates `src/data/content/fr.json` by copying the base language.
2. Adds French to the dropdown in `site.json`.
3. Creates its CV configuration with a fallback.

After that, you only need to translate the JSON and run:

```bash
npm run validate
```

It can also be done manually by following the maintenance guide.

## Configuring CVs by language

Documents are defined in `src/data/resumes.json`:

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

To add the Spanish PDF:

1. Copy it to `public/documents/cv-iker-pintado-es.pdf`.
2. Change the `file` value for `es` to `/documents/cv-iker-pintado-es.pdf`.

## Photograph

The homepage uses an asymmetric editorial composition without initials by default. To display a photograph:

1. Save an optimized image in `public/images/`.
2. Set its path in `portrait.src` inside `src/data/site.json`, for example `/images/iker.webp`.
3. Add or review the alternative text in `portrait.alt`.

`ProfilePanel.astro` will display the image automatically; there is no need to edit the component.

## Editorial date

During `npm run build`, the project checks the Git history and uses the date of the latest commit that modified content or configuration. A purely visual change does not alter the public date.

It can also be updated manually:

```bash
npm run profile:update
```

## Deployment to GitHub Pages

1. Create a repository and push the project to `main`.
2. Open `Settings` → `Pages`.
3. Choose `GitHub Actions` as the source.
4. Push changes or run the workflow manually.

The included workflow automatically calculates the repository subdirectory for GitHub Pages.

For a custom domain, define the following during the build:

```text
SITE_URL=https://www.example.com
BASE_PATH=/
```

## License and usage

The personal and professional content belongs to Iker Pintado García. The code may be adapted to maintain this portfolio, but the texts, data and personal materials must not be reused as the identity of third parties.