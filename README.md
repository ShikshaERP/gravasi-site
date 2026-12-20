# gravasi.com

The Gravasi company website: plain HTML, CSS and JavaScript. No build step, no framework.
Built from the approved Style A mock (9 Dec 2026).

| File | What |
|---|---|
| `index.html` | Home: night hero, solar system with the particle sun, School ERP services, devices, trust, contact |
| `privacy.html`, `terms.html`, `refund.html`, `data-deletion.html`, `contact.html` | Pages Meta, Cashfree and the app stores ask for |
| `demo.html`, `assets/demo.js` | Book a demo: day, time in the visitor's own time zone, school details. Posts to `/demo` → `server/forms.py` |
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

## Hosting (since 20 Dec 2026: Hostinger VPS, Mumbai, the same server as demo.gravasi.com)

- Caddy serves this repo from `/srv/gravasi-site` (`server/Caddyfile.site`, added to `/etc/caddy/Caddyfile`). HTTPS is automatic.
- Every push to `main` is live within 2 minutes: root cron runs `server/gravasi-site-pull` (copied to `/usr/local/bin`).
- Demo bookings: `server/forms.py` (systemd `gravasi-forms`) saves each one to `/var/lib/gravasi-forms/demo.jsonl` and emails it
  when `/etc/gravasi-forms/smtp.env` holds the GoDaddy mailbox (`SMTP_USER`, `SMTP_PASS`, `MAIL_TO`; the owner types the password).
- DNS at GoDaddy: `A @ 187.126.123.243`, `CNAME www gravasi.com`. Old Netlify site (delightful-taiyaki-726091) no longer receives traffic.
- The server is also the temporary demo server: if it is ever cancelled, move this site first (any static host; the form needs `server/forms.py` or another form service).
