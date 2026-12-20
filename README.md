<p align="center">
  <img src="assets/favicon.ico" alt="DeBrose" width="64" />
</p>

<h1 align="center">🎬 DeBrose</h1>

<p align="center">
  <strong>Your one-stop entertainment hub — movies, series &amp; anime, curated and organized.</strong>
</p>

<p align="center">
  <a href="#-features">Features</a> •
  <a href="#-getting-started">Getting Started</a> •
  <a href="#-deployment">Deployment</a> •
  <a href="#-content-management">Content Management</a> •
  <a href="#-comments-backend">Comments</a> •
  <a href="#-disclaimer">Disclaimer</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/static%20site-no%20build%20step-brightgreen" alt="Static site - no build step">
  <img src="https://img.shields.io/badge/vanilla-JavaScript-f7df1e" alt="Vanilla JavaScript">
  <img src="https://img.shields.io/badge/UI-Bootstrap%205-7952b3" alt="Bootstrap 5">
  <img src="https://img.shields.io/badge/hosted%20on-Render-46e3b7" alt="Render">
</p>

---

DeBrose is a lightweight entertainment directory. It does not host videos, instead it catalogs movies, TV series, and anime with ratings, reviews, trailers, and curated links to where each title can be watched or downloaded on third-party services.

The whole site is static: plain HTML, vanilla JavaScript, and local JSON data. There is no server, no build step, and no framework, which makes it fast to load, cheap to host, and easy to contribute to.

## ✨ Features

- 🔍 **Live search** — instant results as you type, plus "smart search" that understands titles, genres, and years
- 🎯 **Filters** — browse by genre, year, and media type (movies / series / anime) with pagination
- 📄 **Preview pages** — poster, description, rating, review, tags, trailer, and watch/download links for every title
- 💬 **Comments** — per-title comment threads powered by Supabase
- ⭐ **Watchlist** — save favorites in your browser (localStorage, no account needed)
- 📊 **Public analytics** — comment-activity dashboards in `ADMIN/`
- 📱 **Mobile-first** — responsive layout built on Bootstrap 5
- 🔒 **Security headers** — CSP and other hardening via `netlify.toml`

## 📸 Screenshots

### Homepage
![DeBrose Homepage](assets/screenshots/homepage.png)

### Movies
![DeBrose Movies](assets/screenshots/movies.png)

### Series
![DeBrose Series](assets/screenshots/series.png)

### Anime
![DeBrose Anime](assets/screenshots/anime.png)

## 🧰 Tech Stack

| Layer | Technology |
| --- | --- |
| Pages | HTML5 |
| Logic | Vanilla JavaScript (ES modules) |
| Data | Local JSON files (`assets/*.json`) |
| Styling | [Bootstrap 5](https://getbootstrap.com/) + custom CSS + [Font Awesome](https://fontawesome.com/) |
| Comments | [Supabase](https://supabase.com/) (Postgres-backed) |
| Hosting | [Netlify](https://www.netlify.com/) (static, no build) |
| Poster metadata | [TMDB](https://www.themoviedb.org/) |

## 📁 Project Structure

```
debrose/
├── ADMIN/                  # Public analytics dashboards (comment stats)
│   ├── analytics.html      # Top commented titles + weekly activity
│   ├── dashboard.html      # Alternate dashboard view
│   ├── analytics.js        # Data loading + chart rendering
│   └── dashboard.js        # Data loading + chart rendering
├── index.html              # Home — search, trending, latest uploads, reviews
├── movies.html             # Movie catalog (filters + pagination)
├── series.html             # Series catalog
├── anime.html              # Anime catalog
├── preview.html            # Title detail page — info, review, links, comments
├── watchlist.html          # Personal watchlist (localStorage)
├── contactUs.html          # Contact form / DMCA requests (Formspree)
├── donations.html          # Support page
├── terms.html              # Terms & conditions
├── maintenance.html        # Maintenance-mode page
├── 400/403/404/500.html    # HTTP error pages (404.html is used by hosting providers)
├── netlify.toml            # Netlify config — security headers
└── assets/
    ├── movies.json         # Movie catalog data
    ├── series.json         # Series catalog data
    ├── anime.json          # Anime catalog data
    ├── js/                 # Page scripts (index, movie, series, anime, preview)
    ├── style.css           # Custom styles
    ├── svg/                # Streaming-platform logos
    ├── screenshots/        # README screenshots
    └── fonts/              # Local webfonts (BTTelecom, Dragon)
```

## 🚀 Getting Started

No dependencies to install. Just serve the folder:

```bash
# Option 1: npx (Node)
npx serve .

# Option 2: Python
python -m http.server 8000

# Option 3: just open index.html in a browser
```

Open `http://localhost:3000` (or `:8000`). The comments feature needs internet access to reach Supabase; everything else works offline.

## ☁️ Deployment

Any static host works — all internal links are plain `.html`, so no rewrite rules are needed.

### Render

1. Sign in at [dashboard.render.com](https://dashboard.render.com) with GitHub
2. **New + → Static Site** → connect the `debrose` repository
3. Build Command: *(empty)* — Publish Directory: *(empty / repo root)*
4. Create → live at `https://debrose.onrender.com`

### Netlify

1. Go to [app.netlify.com/drop](https://app.netlify.com/drop) and drag the project folder in, **or** connect this GitHub repository in the dashboard
2. Build Command: *(empty)* — Publish Directory: *(root)*

When hosted on Netlify, `netlify.toml` adds security headers (CSP, X-Frame-Options, nosniff) and long-lived caching for `assets/*`. On both platforms, `404.html` is used automatically for missing pages.

## 🎬 Content Management

All catalog content lives in three JSON files — no database needed to change what the site shows:

```jsonc
{
  "title": "Example Movie",
  "img": "assets/posters/example.webp",
  "year": 2024,
  "genre": "Sci-Fi, Thriller",
  "rating": 8.2,
  "description": "A short synopsis of the title.",
  "review": "Your editorial review. Supports paragraphs.",
  "trailer": "https://www.youtube.com/embed/...",
  "duration": "2h 15m",
  "status": "Released",
  "tags": ["space", "ai"],
  "studio": "Studio Name",
  "trending": true,
  "links": {
    "Watch1": "https://...",
    "Watch2": "https://...",
    "download1": "https://...",
    "download2": "https://...",
    "download3": "https://..."
  }
}
```

- `movies.json` / `series.json` / `anime.json` are flat arrays of these objects
- Anime entries may include a `mal_id` (MyAnimeList ID)
- `trending: true` pins the title to the home page's Trending section
- `review` entries also appear under "Latest Reviews" on the home page
- Poster paths can be local (`assets/...`) or full URLs

## 💬 Comments Backend

Comments are stored in Supabase and written directly from the browser using the public anon key (visible in `assets/js/preview.js` — that is by design; the anon key is public).

**Required setup** — before relying on comments, configure Row Level Security in your Supabase project:

- Allow **anonymous `select`** on the `comments` table (needed to display comments)
- Allow **anonymous `insert`** on the `comments` table (needed to post comments)
- Deny **everything else** — updates, deletes, and reads of any private columns
- Consider rate limiting (the in-browser 5-minute throttle is easily bypassed)

The site no longer collects or stores commenter IP addresses. The dashboards in `ADMIN/` chart only this public comment data — no login required.

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create a branch for your change
3. Keep the zero-build philosophy — plain HTML/JS/CSS only
4. Open a pull request with a clear description

Ideas: new catalog entries, UI polish, accessibility improvements, or bug fixes.

## 📜 License

This project is shared publicly for reference and learning, but no open-source license has been granted — all rights are reserved by the author. If you'd like to use or adapt any part of it, please [get in touch](contactUs.html) first.

## ⚖️ Disclaimer

DeBrose does **not** host, upload, or stream any video content. Every watch/download link points to a third-party website that DeBrose does not own or control, and links are provided as-is. If you believe any content listed here infringes your rights, please use the [Contact Us / DMCA](contactUs.html) page and it will be handled promptly.

---

<p align="center">Made with 🎬 and ☕ — <a href="https://github.com/8hundr3d-ctrl/debrose">github.com/8hundr3d-ctrl/debrose</a></p>
