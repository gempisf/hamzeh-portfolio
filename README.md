# Hamzeh Alzerky

[Live portfolio](https://hamzeh-alzerky.onrender.com/) · [Warehouse Management System](https://hamzeh-alzerky.onrender.com/work/warehouse-management-system/) · [Housing Cooperative Website](https://hamzeh-alzerky.onrender.com/work/housing-cooperative/) · [Sillage Perfume Store](https://hamzeh-alzerky.onrender.com/work/sillage-perfume-store/)

A personal portfolio with warehouse management and housing cooperative case studies. React renders each page to HTML at build time. Vite bundles Tailwind CSS and local fonts. The site uses native links and static hosting, with no analytics. The hero plots elevation samples from the Damascus area. Move over the ridgeline or touch it to inspect the approximate elevation and reveal a strip of binary digits derived from the terrain. The plot is an illustration with exaggerated vertical scale.

The relief and binary layer are pre-rendered WebP files. The marker interpolates the visible ridge samples in `src/content/ridge.ts`. Keep those three assets together when revising the illustration. Elevation data comes from USGS SRTM via Mapzen Terrain Tiles. Sections appear once during scrolling. The pages remain fully visible with reduced motion or JavaScript disabled.

## Local development

Use Node.js 24 and npm. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Vite loads the typed content and React components through its configuration, so edits to those files restart the development server. Restart it manually after adding or removing a PDF. The generated HTML in `.generated/` is disposable.

## Build and check

```sh
npm run lint
npm run format:check
npm run typecheck
npm run build
npx playwright install chromium
npm test
npm run preview
```

The build runs the TypeScript check and writes `dist/`. The tests start a separate production preview on port 4174. On Linux, use `npx playwright install --with-deps chromium` if system libraries are missing. To use an installed Chromium, set `CHROMIUM_PATH` to its executable. Run `npm run format` to apply Prettier.

The Playwright suite checks keyboard access, same-origin downloads against the source PDF, contact destinations, unpublished routes, direct reloads, search metadata, and layout from 320 to 1920 pixels, including landscape. It runs axe on mobile and desktop. Review typography, focus indicators and the content manually as well.

## Content

- Edit the role, availability, introduction, skill groups, email, external profile links and PDF path in [src/content/profile.ts](src/content/profile.ts). Keep the GitHub and LinkedIn addresses absolute. The page and structured data read the same links. Update the initials in the SVG wordmark and favicon, and the 1200 × 630 sharing image at `public/social.png`, if the identity changes.
- To add a project, create a `Project` in [src/content/projects.ts](src/content/projects.ts) and append it to `projectCatalog`. Use a unique lowercase slug with hyphens. Write the summary, status, technology list and case study sections. The first four technologies appear on the homepage and the full list appears on the project page.
- Leave `published: false` until the work is cleared for sharing. This excludes the entry from navigation, production HTML and the sitemap. Anything in `public/` is copied into the build, so keep private images outside that directory.
- Set `demoUrl` to link to a live demo from the homepage and case study. The housing cooperative uses illustrative data. Its forms validate inputs locally without sending or storing submissions.
- Put approved screenshots in `public/images/<project>/`. Set the project's `preview` to the lead screenshot. Add an ordered walkthrough to a section using `gallery.label` and `gallery.steps`. Each screenshot needs a path relative to `public/`, original width and height, descriptive alt text, a title and a caption. The walkthrough links directly to the full-resolution files. Omit both fields for text-only projects.
- Replace the approved file only when there is a new approved PDF. Use `public/resume/Hamzeh-Alzerky-CV.pdf`, or change `profile.resume` to a different path relative to `public/`. Rebuild after changes. The build copies the bytes unchanged. If the file is absent at build time, the header omits the download link.

Layout and page components are in [src/components](src/components). [src/styles.css](src/styles.css) defines the typography, palette and responsive layouts. [src/render.tsx](src/render.tsx) handles document metadata. [vite.config.ts](vite.config.ts) generates the static routes, robots file and sitemap.

## Deployment settings

Set `SITE_URL` to the final public URL including any repository path. It controls canonical and Open Graph URLs, the sitemap, and the base for local assets and links. A trailing slash is optional. Without `SITE_URL` the build omits absolute metadata and the sitemap. Use `BASE_PATH` alone for a preview under a subpath. `SITE_URL` takes precedence.

To test the repository path locally in a POSIX shell, keep the same settings for the build, tests and preview.

```sh
export BASE_PATH=/hamzeh-alzerky-portfolio/
npm run build
npm test
npm run preview
```

Open the URL Vite prints. Follow the case study link and reload the page. Each published case has its own `work/<slug>/index.html`. No catch-all rewrite is needed.

### GitHub Pages

[The workflow](.github/workflows/pages.yml) checks pull requests without deploying. Publishing requires a manual run. Confirm that the account supports Pages for this private repository and that all files in `dist/`, including the resume, are cleared for public access.

1. Merge the workflow into the default branch.
2. In **Settings → Pages**, select **GitHub Actions** as the source.
3. When ready to publish, open **Actions → Portfolio → Run workflow** and choose the approved branch.

The workflow reads the real site URL from GitHub Pages, builds, tests and uploads `dist/`. After deployment it opens the published pages in Chromium and checks the downloaded filenames and contents. The post-deployment check assumes public access. For an existing deployment you can run it independently with `LIVE_URL` set to the full site address.

```sh
npm test -- --grep "resume download"
```

### Vercel and Cloudflare Pages

Use Node.js 24, the build command `npm run build`, and output directory `dist`. On Vercel choose a static Vite project. On Cloudflare Pages choose a static project with the same build settings. Set `SITE_URL` in the production environment and rebuild after a domain change. Keep it unset in temporary previews. Verify the case study by reloading its URL and run the live download check above.

## Credits

Geist and IBM Plex Mono are self-hosted through Fontsource. The [font licenses](public/licenses) are included with the site. The Damascus illustration uses [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/). SRTM terrain data courtesy of the U.S. Geological Survey. Elevations were smoothed, sampled at variable intervals and simplified into SVG contours for display.
