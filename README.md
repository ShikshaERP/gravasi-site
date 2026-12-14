# gravasi.com

The Gravasi company website: plain HTML, CSS and JavaScript. No build step, no framework.
Built from the approved Style A mock (9 Dec 2026).

| File | What |
|---|---|
| `index.html` | Home: night hero, solar system with the particle sun, School ERP services, devices, trust, contact |
| `privacy.html`, `terms.html`, `refund.html`, `data-deletion.html`, `contact.html` | Pages Meta, Cashfree and the app stores ask for |
| `demo.html`, `assets/demo.js` | Book a demo: day, time in the visitor's own time zone, school details. Goes to Netlify Forms as "demo" |
| `assets/site.css` | All styles (light + dark, phone / tablet / desktop, reduced motion) |
| `assets/site.js` | Theme, scroll reveal, Login (every page) |
| `assets/particles.js`, `assets/home.js` | Home page motion |
| `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `og.png` | Icons and the link-preview image |

Preview locally: `python3 -m http.server 8765` in this folder, then open http://127.0.0.1:8765/.

## Before going live (after incorporation)

1. Put the registered office address and CIN in place of "Address as on our Certificate of Incorporation" (in `index.html`, `contact.html` and the legal pages; search for "Certificate of Incorporation").
2. Ask the CA to confirm "Gravasi Private Limited" wording, and get a lawyer to read the four legal pages.
3. (Done 9 Dec 2026: search engines allowed.) Remove the `<meta name="robots" content="noindex,nofollow">` line from every page and replace `robots.txt` with:
   ```
   User-agent: *
   Allow: /
   Sitemap: https://gravasi.com/sitemap.xml
   ```
4. When Open Gate is live: set `OPEN_GATE_LIVE = true` at the top of `assets/site.js`. Login then asks for the product (and remembers the last one); the Open Gate card shows "Live" and "Sign in".

5. When `school.gravasi.com` is live: bring back Login and Sign in by reverting the commit "hide Login until School ERP is hosted" (14 Dec 2026).

## Deploy (recommended: Cloudflare Pages, free)

Not set up yet; needs the owner's OK.

1. Push this folder to a GitHub repository.
2. Cloudflare Pages → Create project → connect the repository. Build command: none. Output folder: `/`.
3. Add the custom domain `gravasi.com` (and `www.gravasi.com`). Either move the domain's nameservers from GoDaddy to Cloudflare (simplest), or keep GoDaddy DNS and add the CNAME records Cloudflare shows.
4. Keep the `school` (and later `gate`) DNS records pointing at the School ERP servers as they are today.

Cloudflare Pages serves `privacy.html` at `https://gravasi.com/privacy`, which is the URL used in the canonical tags and the sitemap. HTTPS is automatic. Every push to `main` redeploys.

Other options that also work: Netlify, GitHub Pages, or an S3 bucket + CloudFront in Mumbai.
