# Beta hosting decision

December 2026 · Public demo for busy professionals and students

Keep one GitHub repository and one Expo export for the beta. Share [the welcome page](https://demo.decisioneats.pages.dev/welcome).
Try the live demo opens the sample kitchen. Open full app leads to
[the production app](https://decisioneats.pages.dev/) without carrying over edits. This keeps the demo current as Now and Plan change.

| Arrangement | Best fit | Tradeoff |
| --- | --- | --- |
| One app and one deployment | Beta preview with a small landing page in `public/welcome.html` | Copy edits rebuild Expo. The site and demo roll back together. |
| One repository, two deployments | Marketing needs its own release schedule or the main domain | Move static files into `website/`, give them a separate Pages project and link to the app on a subdomain. Check links across both deployments. |
| Separate repositories | Contributors need access only to marketing, or ownership splits | Independent permissions and releases add coordination for shared assets and changes spanning both sites. |

## Reproduce the demo

- Run `npm run web:demo` in a local checkout. Serve it with
  `cd output/demo && node ../../scripts/serve-web.mjs`. Open
  `http://localhost:8081/welcome`. The demo uses a sample pantry in memory.
  Refresh to reset. It requires no credentials.
- Cloudflare sets [CF_PAGES_BRANCH](https://developers.cloudflare.com/pages/configuration/build-configuration/).
  The `demo` branch selects the demo during `npm run web:build`. The former
  preview keeps demo isolation and redirects previously shared links to the new host.
  That build excludes public service keys and dotenv files. Other branches
  keep their normal account flow. Never point the production branch at the demo.
- A demo visit does not register a tester. Ask for feedback on the original
  invitation. Keep photos, login, ads and payments out of this preview.
- To update the demo, publish a reviewed change on the demo branch. To roll
  back a change, revert it there and verify the preview again. A branch alias
  follows new builds. Older immutable URLs may remain accessible.

## Before sharing a preview

1. Follow the [web release guide](../07_WEB_LAUNCH.md). Verify the live production
   branch and preview rules before pushing anything. Use one approved nonproduction
   branch only if demo mode and test data can be isolated from production and
   other previews. Otherwise use a dedicated demo project.
2. Confirm the export contains `dist/welcome.html`. [Pages serves HTML at
   extensionless URLs](https://developers.cloudflare.com/pages/configuration/serving-pages/).
   Open `/welcome` directly and verify the headline, since a missing file can
   still return the app with HTTP 200. Follow the demo link and refresh `/`.
   Verify no production account or data is required.
3. Treat [preview URLs](https://developers.cloudflare.com/pages/configuration/preview-deployments/)
   as public unless access controls are verified. A separate URL alone does
   not isolate backend data.

## Before production

Prefer two projects in the same repository if the public homepage needs to
live at `/` while the app keeps its own root. [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/monorepos/)
supports different build commands and directories per project. Keep the Expo
build at the repository root and publish only the static site directory for
marketing. Configure [build watch paths](https://developers.cloudflare.com/pages/configuration/build-watch-paths/)
so marketing edits skip Expo and shared assets trigger both builds.

[Vercel](https://vercel.com/docs/monorepos) and
[Netlify](https://docs.netlify.com/build/configure-builds/monorepos/) also
support multiple sites from a repository. The existing Pages release process
already covers this need.
