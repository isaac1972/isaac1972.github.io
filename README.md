# 1s44c.com — Isaac Rallo personal site

Static site (plain HTML/CSS/JS, no build step). Made to be hosted on **GitHub Pages**
with your existing domain **1s44c.com** pointed at it via DNS.

## Local preview

```bash
cd ~/Desktop/1s44c.com-website
python3 -m http.server 8080
# open http://localhost:8080
```

## Deploy — GitHub Pages (free, recommended)

You do **not** need to transfer the domain to Infomaniak, and you don't need
Aruba webspace. Registrar (where the domain lives) and hosting (where the files
live) are separate things. Keep the domain at Aruba, just point DNS at GitHub.

### 1. Create the repo and push

```bash
cd ~/Desktop/1s44c.com-website
git init
git add -A
git commit -m "1s44c.com site"
git branch -M main
# create an empty repo named e.g. "isaac1972.github.io" (or any name) on GitHub, then:
git remote add origin git@github.com:isaac1972/<repo-name>.git
git push -u origin main
```

> Tip: naming the repo `isaac1972.github.io` gives you a free
> `https://isaac1972.github.io` mirror while the custom domain propagates.

### 2. Enable Pages with the custom domain

GitHub repo → **Settings → Pages**:
- Source: **Deploy from a branch** → branch `main` / `(root)`
- Custom domain: `1s44c.com` → **Save**
- The repo already contains a `CNAME` file with `1s44c.com` (required).
- Once DNS is live, tick **Enforce HTTPS** (the option appears only after
  GitHub can issue the certificate — give it up to ~24h after DNS propagates).

### 3. Point DNS at GitHub (in Aruba's panel — keep everything else!)

Log in to Aruba → your domain → DNS management, and set:

| Type  | Host | Value                                      |
|-------|------|--------------------------------------------|
| A     | @    | 185.199.108.153                            |
| A     | @    | 185.199.109.153                            |
| A     | @    | 185.199.110.153                            |
| A     | @    | 185.199.111.153                            |
| CNAME | www  | isaac1972.github.io                        |

(If a `www` A-record or `@` A-record already exists pointing to Aruba's
`62.149.128.40`, replace those values with the ones above.)

**⚠️ Do NOT touch the MX records** (`MX 10 mx.1s44c.com`) or any TXT/other
records — the domain has mail on it. Only add/replace the website records.

DNS propagation: usually minutes to a few hours (Aruba's nameservers can be
slow). Check with:

```bash
dig +short 1s44c.com        # should return the 4 GitHub IPs
dig +short www.1s44c.com    # should return isaac1972.github.io
```

### Why not transfer to Infomaniak?

You don't need to. Transferring only moves the *registration* (billing/renewal)
to Infomaniak; it changes nothing about hosting. Do it only if you want
everything under one invoice. Note the domain currently has
`clientTransferProhibited` — you'd have to unlock it at Aruba and request the
auth code. For a website, DNS records are all you need, and they work exactly
the same at any registrar.

## Structure

```
index.html   — the whole site (single page)
styles.css   — design (dark theme, lime accent, Space Grotesk/Inter/JetBrains Mono)
script.js    — terminal typing effect, scroll reveals, mobile nav
favicon.svg  — favicon
CNAME        — GitHub Pages custom domain (do not delete)
.nojekyll    — stops Jekyll from processing the repo (do not delete)
```

## Contact

No public email and no form, on purpose: spam bots harvest both. Visitors
reach you via DM links (formerly-twitter, LinkedIn) and GitHub.

## Content TODO (see comments at top of index.html)

- Timeline dates confirmed by you (2eeet 2017–2020, Plutohash 2021–2025, etc.).
- Add anything from LinkedIn you want represented (the site is deliberately
  developer + entrepreneur focused).