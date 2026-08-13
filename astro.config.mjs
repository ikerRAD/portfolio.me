import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const repository = process.env.GITHUB_REPOSITORY;
const [owner, repo] = repository?.split('/') ?? [];
const isUserSite = Boolean(owner && repo && repo === `${owner}.github.io`);

const derivedSite = owner ? `https://${owner}.github.io` : 'https://example.com';
const derivedBase = repo && !isUserSite ? `/${repo}` : '/';
const configuredBase = process.env.BASE_PATH ?? derivedBase;
const rootPath = configuredBase === '/' ? '/' : `${configuredBase.replace(/\/$/, '')}/`;

export default defineConfig({
  site: process.env.SITE_URL || derivedSite,
  base: configuredBase,
  output: 'static',
  trailingSlash: 'always',
  compressHTML: true,
  build: {
    format: 'directory'
  },
  integrations: [
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname;
        return pathname !== rootPath && !pathname.endsWith('/404/');
      }
    })
  ]
});
