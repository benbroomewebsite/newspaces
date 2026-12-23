# New Spaces

An early website for New Spaces. The front page follows Daniel's Triple Phase
portfolio; project pages, galleries, document readers and the Keystatic editor
come from Ben Broome's portfolio. See `docs/build-plan.md` for the direction
and what is still awaited. The two example projects are layout samples.

## Local development

Use Node.js 22 and the pnpm version pinned in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Project media is not in Git. With Ben's portfolio checkout (and its local
bucket mirror) beside this one, copy the New Spaces projects and their media:

```sh
node scripts/import-from-portfolio.mjs
```

Open the local URL printed by Next.js. `/keystatic` edits files locally without
credentials. No environment file is needed for local media. Copy `.env.example`
to `.env.local` when configuring public URLs. Never copy the portfolio's `.env`
files: New Spaces must have its own services and credentials.

```sh
pnpm check
pnpm test
pnpm typecheck
pnpm build
```

The collector runs before development, checks and builds. Edit `content/site.json`
and `content/works/*.json`, rather than `lib/generated/`. Missing media and
incomplete projects produce build warnings. The gallery checks exercise the
layout rules; content tests run in a temporary directory.
GitHub Actions runs the tests, type check and production build on pushes and PRs.

## Project map

- `app/(site)/`: front page (after the Menil Collection's exhibitions page: the
  activities as a sliding row of photographs, then About, Trustees, Contact),
  programme pages and project pages. Set in Neue Haas Grotesk. The activity filter and the
  typeface trials are archived at the tag
  `archive/activity-filter-and-font-trial-2026-12`. The contact form
  (`components/contact.tsx`) does not send yet.
- Earlier front pages (the slideshow, the text-first page at `/text`, the About
  page at `/bio`) are archived at the git tag `archive/front-pages-2026-11`;
  `git switch --detach archive/front-pages-2026-11` brings them back to look at.
  `/bio` and `/text` now redirect to the front page.
- `components/`: index, project galleries, image/PDF readers, editor image organiser.
- `content/`: editable text and projects; `public/uploads/`: local media.
- `lib/`: content normalisation, gallery rules, media resolution and site metadata.
- `scripts/`: content collection, PDF runtime preparation and validation.
- `docs/project-audit.md`: clone comparison and decisions about inherited files.
- `docs/next-steps.md`: meeting prompts and future media setup.

## Package updates

Dependabot proposes updates every Monday. Minor and patch versions come as one
pull request, which `.github/workflows/merge-dependabot.yml` merges once the
checks pass; pushing to `main` publishes the site on Vercel. Major versions wait
for someone to merge them. "Check site" also looks for serious security problems
every morning and fails if it finds one.

## Editor and launch

Local editing is available in development. The production editor stays disabled
unless `NEXT_PUBLIC_KEYSTATIC_STORAGE=github`. Its repository is
`benbroomewebsite/newspaces`; before enabling it, configure a separate Keystatic
GitHub app and server secrets (`KEYSTATIC_GITHUB_CLIENT_ID`,
`KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET`), following the installed
Keystatic version's setup. Editor branches require review/merge through GitHub;
only Dependabot updates merge automatically (below).

Drafts default to `noindex`, with all crawling disallowed in `robots.txt`.
At launch, confirm the public domain, set `NEXT_PUBLIC_SITE_URL`, and set
`NEXT_PUBLIC_SITE_INDEXABLE=true`. Search directives do not provide access control.
Public environment values are baked into the build, so rebuild after changes.

Media lives in the `newspaces` R2 bucket on Ben's Cloudflare account
(his Drawing a Blank login), keyed by site path. During review it is served
from the bucket's rate-limited `r2.dev` address; move to a custom domain
before launch. Set `NEXT_PUBLIC_MEDIA_BASE_URL` to that address on Vercel. Leave it empty locally to serve the gitignored copies in `public/`.
To add or replace media, put the files in `public/work`, log Wrangler into that
account (`wrangler whoami` to check), and run
`node scripts/upload-media.mjs newspaces`; commit the updated `lib/media-map.json`.
