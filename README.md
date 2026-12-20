# DeBrose

DeBrose is a static entertainment hub: a curated directory of movies, TV series, and anime with reviews, ratings, trailers, and links to where to watch or download them on third-party services.

Built as a lightweight static site — no build step, no server. HTML + vanilla JavaScript + local JSON data.

## Pages

| Page | Purpose |
| --- | --- |
| `index.html` | Home: search, trending, latest uploads, reviews |
| `movies.html` / `series.html` / `anime.html` | Browsable catalogs with genre/year filters and pagination |
| `preview.html` | Detail view: info, review, trailer, watch/download links, comments |
| `watchlist.html` | Personal watchlist (saved in the browser via localStorage) |
| `terms.html`, `contactUs.html`, `donations.html` | Legal / DMCA contact / support |
| `maintenance.html`, `400/403/404/500.html` | Status pages |

## Content data

All catalog data lives in `assets/movies.json`, `assets/series.json`, and `assets/anime.json`. Each entry has a title, year, genre, rating, description, review, trailer, poster, and watch/download links.

## Comments

Comments are stored in Supabase. The browser talks to it directly with the public (anon) key. Make sure Row Level Security policies on the `comments` table allow anonymous insert + select but nothing else, and add server-side rate limiting if comment spam becomes a problem.

## Run locally

Any static file server works, e.g.:

```
npx serve .
```

or just open `index.html`. (Note: the comments feature needs a network connection to Supabase.)

## Deploy to Netlify

Drag-and-drop the folder into Netlify, or connect the GitHub repo. `netlify.toml` adds security headers; `404.html` is used automatically. No build command is needed.

## Credits

- Styling: [Bootstrap 5](https://getbootstrap.com/), [Font Awesome](https://fontawesome.com/)
- Poster data attribution: [TMDB](https://www.themoviedb.org/)
- Comments backend: [Supabase](https://supabase.com/)

## Legal

DeBrose does not host any video content. All watch/download links point to third-party websites that DeBrose does not control. If you believe content listed here infringes your rights, use the Contact Us / DMCA page.
