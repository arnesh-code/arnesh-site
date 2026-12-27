# Arnesh Karunagaran — Portfolio

Black + acid-green editorial portfolio for **Arnesh Karunagaran**,
aspiring QA engineer from Hatton, Sri Lanka. Static website
(HTML + CSS + JavaScript) with a Supabase database for the
"Send me a message" form. No server to run, no build step.

Live address (free Vercel name, no domain bought):
**https://arnesh-site.vercel.app**

## Folder map

```
arnesh-portfolio/
├── index.html            <- the page (content + SEO tags)
├── css/
│   └── style.css         <- ALL the design
├── js/
│   ├── config.js         <- Supabase URL + publishable key
│   └── main.js           <- ALL the behaviour (form, lightbox, motion)
├── assets/               <- photos, favicon, social-share image
├── database/
│   └── supabase.sql      <- messages table + security rules (reference)
├── vercel.json           <- Vercel settings (clean URLs, safe headers)
├── robots.txt            <- SEO: tells Google it may crawl
├── sitemap.xml           <- SEO: page list for Google
├── .gitignore
└── README.md             <- you are here
```

## Run it on your laptop (VS Code)

1. Open this folder in VS Code.
2. Install the **Live Server** extension (Ritwick Dey).
3. Right-click `index.html` -> **Open with Live Server**.

The message form works locally too — it sends to the same
Supabase database (see below).

## Put it on GitHub (new repo: `arnesh-site`)

From a terminal inside this folder:

```bash
git init
git add .
git commit -m "Arnesh portfolio — first version"
git branch -M main
git remote add origin https://github.com/arnesh-code/arnesh-site.git
git push -u origin main
```

Create the empty `arnesh-site` repository on GitHub first
(no README / .gitignore added there), then run the commands above.
Every later change: `git add .`, `git commit -m "what changed"`,
`git push` — Vercel redeploys automatically.

## Deploy on Vercel (free name, no domain to buy)

1. Go to **vercel.com** -> **Add New... -> Project**.
2. Import the GitHub repo **`arnesh-code/arnesh-site`**.
3. Framework Preset: **Other**. Root Directory: `./`
   Build Command: leave empty. Output Directory: leave empty.
4. Click **Deploy**. Your free address is
   `https://arnesh-site.vercel.app`.
5. After every `git push`, Vercel publishes the new version
   automatically (about a minute).

> If Vercel gives a different name (for example
> `arnesh-site-xyz.vercel.app`), search this project for
> `arnesh-site.vercel.app` and replace it with the real
> address in `index.html`, `robots.txt` and `sitemap.xml`,
> then push again. Same steps later if you buy your own domain
> (add it in Vercel -> Project -> Settings -> Domains).

## Message form + Supabase database

- `js/config.js` holds the Supabase project URL and the
  **publishable** key. That key is safe in a website: database
  rules let visitors **insert** a message only — nobody can read
  messages with it. **Never** paste the `service_role` / secret
  key into this project or GitHub.
- Read your messages: **supabase.com** -> project
  `arnesh-portfolio` -> **Table Editor -> messages**.
- `database/supabase.sql` recreates the table and its security
  rules (Row Level Security ON, insert-only for visitors) if the
  Supabase project is ever rebuilt: paste it into
  **SQL Editor** and click **Run**.

## SEO checklist (already built in)

- Title, meta description, keywords, author, robots meta
- Canonical link, Open Graph + Twitter card (link previews)
- JSON-LD `WebSite` + `ProfilePage` + `Person` schema (name, Hatton, BSc, languages, services, LinkedIn, GitHub)
- Semantic headings (one `h1`, `h2` per section), image `alt` text
- Favicon (512 + 32) + Apple touch icon + web manifest, `robots.txt` + image `sitemap.xml`
- Hero image preloaded; below-fold images lazy-loaded with width/height (no layout shift)

After the first deploy, add the site to **Google Search Console**
and submit `sitemap.xml`.

## Honest skills note

This site says "aspiring / learning" on purpose: manual testing
in progress, basics of Python, HTML, CSS, Java, Bootstrap, SQL
and Oracle. Keep it true as you grow — update the Skills section
when you finish each topic.
