# Yes this is my Car(r)d

I initially used carrd but I refuse to pay for more elements, so I decided to make my own. It started as a
single HTML file, then grew into a full Next.js site. Live at [vanillaine.my.id](https://vanillaine.my.id).

Five pages, one sidebar full of socials, and a "currently playing / watching / reading" column on the right
that updates itself:

| Page | What's there |
| --- | --- |
| `/` | Intro, live Discord status + what I'm listening to / playing |
| `/anime` | Favorite anime & manga (straight from MyAnimeList) |
| `/films` | Films (TMDB) & books |
| `/games` | Favorite games |
| `/idols` | J-pop & K-pop faves, hover to reveal the photo/video |

The copy on those pages (intro, byf/dni, the little description under each page's header, badges) isn't
hardcoded, and neither are the pictures and the film/book/game/idol favorites — they live in a database and I edit
them at [admin.vanillaine.my.id](https://admin.vanillaine.my.id). See [Admin panel](#admin-panel) below. Anime and
manga favorites still come straight from MyAnimeList.

## Stack

| What | Used for |
| --- | --- |
| [Next.js 16](https://nextjs.org) (App Router, Turbopack) | Routing, server components, ISR caching |
| [React 19](https://react.dev) | UI |
| [TypeScript](https://www.typescriptlang.org) | Types |
| [Tailwind CSS v4](https://tailwindcss.com) | Styling, CSS-first config in `app/globals.css` |
| [Prisma 7](https://www.prisma.io) + [Supabase](https://supabase.com) (Postgres) | Editable content + admin sessions |
| [Better Auth](https://www.better-auth.com) | Google sign-in for the admin panel |
| [Vercel](https://vercel.com) | Hosting |
| [Geom](https://fonts.google.com/specimen/Geom) via `next/font` | Main font, with [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) as its fallback |
| [Faculty Glyphic](https://fonts.google.com/specimen/Faculty+Glyphic) via `next/font` | Poster labels |
| [Base UI](https://base-ui.com), [Sonner](https://sonner.emilkowal.ski) | Dialogs, inputs, and toasts in the admin panel |
| [Lucide](https://lucide.dev), [Simple Icons](https://simpleicons.org) | UI icons, social icons |

### Design system

The look comes from [BATON](https://github.com/mahawaditra/baton), another project of mine: same colour tokens, type
scale, radii and motion, dark mode only. Colours live in two layers in `app/globals.css`: a raw palette, then roles
(`--surface`, `--primary`, ...) that point at it, and components only use the roles. The poster hover overlay is the
one thing kept from the original site.

## APIs & credits

A lot of these are **unofficial** (community projects, undocumented endpoints, or plain HTML scraping), so
they can break or disappear whenever. Every one of them has a fallback, so the site never shows an error, it
just shows the hand-written version from `data/curated.ts` instead.

| Source | Used for | Official? | Notes |
| --- | --- | --- | --- |
| [MyAnimeList](https://myanimelist.net) `animelist/<user>/load.json` | Currently watching / reading | **Unofficial** | The undocumented JSON MAL's own list pages load. No key. |
| [Jikan](https://jikan.moe) | Anime & manga favorites | **Unofficial** | Community MAL scraper. Its user endpoints have been down since Aug 28 2026 ([jikan-rest#612](https://github.com/jikan-me/jikan-rest/issues/612)). |
| [jikan-edge](https://jikan.lucashdo.com) | Same, as a fallback | **Unofficial** | Community Jikan mirror, tried when Jikan is down. |
| [TMDB](https://www.themoviedb.org) | Film search in the admin (poster, director, year) | Official | Needs a free API key. |
| [IGDB](https://api-docs.igdb.com) (via Twitch) | Game search in the admin (cover, year) | Official | Twitch client-credentials login. |
| [Lodestone](https://na.finalfantasyxiv.com/lodestone/) | FFXIV character card | **Scraped** | No character API exists anymore, so the public page is parsed. |
| [OverFast API](https://overfast-api.tekrop.fr) | Overwatch name & rank | **Unofficial** | Community project that parses Blizzard's career pages. |
| [Lanyard](https://github.com/Phineas/lanyard) | Discord status & activity | **Unofficial** | Third-party service; needs to be in their Discord server. Polled every 15s from the browser. |
| [uma.moe](https://uma.moe/api/docs) | Umamusume trainer & inheritance parent | **Unofficial** | Community site, API key from their Discord. |
| [umapyoi.net](https://umapyoi.net) | Umamusume character names | **Unofficial** | Community database, open API. |

Other credits:

- This product uses the TMDB API but is not endorsed or certified by TMDB.
- Posters, covers, and photos belong to their respective owners (MAL, TMDB, IGDB, and the
  artists/labels/agencies). This is a fan page.
- Cursors: [FF1.0 Cursors](https://www.rw-designer.com/cursor-set/ff1-0) by THTH (public domain).
- Small icons: [Simple Icons](https://simpleicons.org) and [SteamGridDB](https://www.steamgriddb.com)
  (the monochrome FFXIV icon is by Peggin).

## Running it locally

```bash
npm install
cp .env.example .env.local   # then fill it in
npm run db:migrate           # creates the tables
npm run db:seed              # seeds the starting copy
npm run dev
```

Open <http://localhost:3000> for the public site and <http://localhost:3000/login> for the admin panel. Locally,
leave `NEXT_PUBLIC_ADMIN_HOST` empty: Google OAuth won't authorize a `*.localhost` subdomain, so without that variable
the admin pages just live at `/login`, `/dashboard`, `/pages`, and `/favorites`. Other scripts: `npm run build`, `npm start`,
`npm run typecheck`.

## Admin panel

`admin.vanillaine.my.id` is the same Next.js app as the public site, deployed once, on the same Vercel
project — [proxy.ts](proxy.ts) looks at the request's `Host` header and serves the admin routes only there.
Visiting an admin path (`/dashboard`, `/pages`, `/favorites`, `/login`) on the public domain just 301s over to the admin one.

Login is Google OAuth via Better Auth. There's no invite/whitelist table — signing in works for anyone with a
Google account, but [`requireAdmin()`](lib/admin/require-admin.ts) only grants edit access when the signed-in
email matches `OWNER_EMAIL`. Anyone else just gets bounced, with an inert, capability-less account row left
behind.

What's editable:

| Screen | Editable | Rules |
| --- | --- | --- |
| `/dashboard` — Profile picture, header | Link or uploaded file, and whether Discord's picture covers mine | See [below](#pictures-and-videos) |
| `/dashboard` — Badges | The badges next to "age" (pronouns, MBTI, language, ...) | `age` itself isn't here — it's always computed from my birthdate |
| `/dashboard` — Sections | Homepage sections (introduction, seasonals, ...) | `introduction` can't be deleted (its content still can be edited); add/reorder/remove the rest freely |
| `/dashboard` — byf / dni | The bullet points under each | At least one bullet per list always has to stay |
| `/pages` | The one description paragraph under each page's header (`ani-manga`, `films`, `books`, `games`, `j-pop`, `k-pop`) | Fixed set, edit-only — the page layouts wire these slots in directly |
| `/favorites` | Films, books, games, J-pop, and K-pop favorites: picture, title, label, order | 1 to 10 per section. Films and games can be filled in by searching |

Any of those text fields accepts a tiny markdown subset — see [components/RichText.tsx](components/RichText.tsx):
`**bold**`, `_italic_`, `***bold italic***`, `[text](url)`. No nesting, nothing block-level (no headers/lists
inside a field).

An edit shows up on the public site right away: every admin Server Action calls `updateTag` on the way
out, so the next request to the public page picks it up — no redeploy needed.

### Pictures and videos

The profile picture, header, posters, and idol photos/logos all work the same way: each one keeps a link **and** one
uploaded file, and a radio picks which of the two is shown. Uploading again replaces the old file.

- Uploads (or a file copied from a link) go through a crop window first, shaped like the place they end up in.
- Photos become WebP (450 KB at most), GIFs become a moving WebP, videos become a silent MP4 (2.5 MB each at most). Vercel
  refuses requests over 4.5 MB, so big photos and videos are shrunk in the browser before they are sent.
- Files live in the `media` table and are served from `/api/media/<id>` with a one-year cache; every upload gets a new id.
  The admin shows how much of the 500 MB Supabase free tier is used.
- The profile picture has a switch for letting the Discord one cover it.

The conversion is done by [sharp](https://sharp.pixelplumbing.com) on the server and
[Mediabunny](https://mediabunny.dev) in the browser, cropping by
[react-easy-crop](https://github.com/ValentinH/react-easy-crop).

### Keeping the database awake

Supabase pauses free projects that sit idle, which breaks the login and any new deploy. `vercel.json` has a daily cron
that hits `/api/cron/keepalive` and runs one small query. Set `CRON_SECRET` in Vercel to lock that route down (optional).

### One-time setup for a fresh environment

1. **Supabase** — new project, then Project Settings → Database → Connect for the pooled (`DATABASE_URL`)
   and direct (`DIRECT_URL`) connection strings.
2. **Google OAuth** — Google Cloud Console → APIs & Services → Credentials → OAuth client ID (Web
   application). Authorized redirect URI: `<BETTER_AUTH_URL>/api/auth/callback/google`.
3. **DNS + Vercel** — add an `admin` subdomain record at the registrar pointing at Vercel (same as the apex),
   then add `admin.vanillaine.my.id` as a second domain on the same Vercel project.
4. Fill in the rest of `.env.example`'s admin section (`BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`,
   `NEXT_PUBLIC_ADMIN_HOST`, `OWNER_EMAIL`) and set the same variables in Vercel.
