# Datos editables

- `content/<idioma>.json`: todos los textos, experiencias, proyectos y tecnologías.
- `site.json`: enlaces, idiomas disponibles, fotografía y opciones generales.
- `resumes.json`: PDFs y fallbacks por idioma.

Para añadir un idioma sin tocar Astro:

```bash
npm run locale:add -- --code=fr --label=Français --from=es --date-locale=fr-FR --og-locale=fr_FR
```

Después traduce el JSON generado y ejecuta:

```bash
npm run validate
```

Consulta `docs/GUIA-MANTENIMIENTO.md` para más ejemplos.
