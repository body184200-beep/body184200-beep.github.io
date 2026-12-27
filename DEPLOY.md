# Deploying وصلة (wasla)

The site is plain static files: no build step, no dependencies. This file records where it is
hosted and the exact steps to publish a change.

## Where it lives

| Host | Address | Notes |
| --- | --- | --- |
| **Cloudflare Pages** (official) | **https://waslatools.pages.dev** | Project `waslatools`, account `body184200@gmail.com` (account id `f2f648f01fe419fcc6bf8ae5c42a2b9b`). Deployed by direct upload. This is the address to share. |
| GitHub Pages (source + fallback) | https://body184200-beep.github.io | Serves `main` from the repo root. Its pages carry canonicals pointing at itself. |
| Netlify (fallback, do not share) | https://waslatools.netlify.app | Free plan, no badge-free. **`*.netlify.app` is blocked by Egyptian ISPs**, so this link does not open for the audience. Kept only as a spare copy. |

`waslatools.pages.dev` was chosen because plain `wasla` is taken on every free host
(`wasla.netlify.app`, `wasla.vercel.app`, `wasla.pages.dev`, `wasla.surge.sh` all belong to others).

## Publishing a change

1. **Edit the files in this repo** (`main` branch). GitHub Pages republishes itself a minute later.
2. **Build the Cloudflare copy.** Each host needs its own absolute URLs, so the deployed copy is
   derived from the repo rather than committed to it:

   ```bash
   git clone --depth 1 https://github.com/body184200-beep/body184200-beep.github.io.git site
   cd site && rm -rf .git
   HOST=https://waslatools.pages.dev
   sed -i "s|https://body184200-beep\.github\.io|$HOST|g" *.html sitemap.xml robots.txt
   # Cloudflare Pages 308-redirects *.html to the extension-less URL, so canonicals
   # and the sitemap must name the final URL (/about, not /about.html).
   sed -i -E "s#$HOST/([a-z0-9-]+)\.html#$HOST/\1#g" *.html sitemap.xml
   zip -r -X ../wasla-deploy.zip . -x '.git/*' -x '*.md'
   ```

   The `*.md` exclusion matters: `README.md`, `BRIEF.md` and this file are repo notes, not site
   content, and everything in the zip is publicly reachable on the deployed host. Keep the files in
   the repo, never in the deploy.

3. **Upload it**: Cloudflare dashboard → Workers & Pages → `waslatools` → **Create deployment**
   → drag in `wasla-deploy.zip` (or click *file* and pick it) → wait for *all files uploaded*
   → **Save and deploy**. A new hash preview URL appears; `waslatools.pages.dev` switches to it.

## Host behaviour worth knowing

- **Pretty URLs.** Cloudflare Pages serves `/about` and redirects `/about.html` to `/about`. Internal
  links in the pages still use `.html` and take one redirect hop, which works. Canonicals, `og:url`
  and the sitemap use the extension-less form.
- **Message links.** `js/message.js` builds the "رسالة توصل للعميل" link and picks the file name by
  host: `message` on `*.pages.dev`, `message.html` everywhere else. Do not hard-code either one.
- **No badge.** Cloudflare Pages adds nothing to the page. Netlify's free plan injects a
  "Powered by Netlify" badge; one more reason it is only a spare.
- `message.html` intentionally has no canonical or `og:url` — every share link is parameterised.

## Check a deploy before telling anyone it is live

```bash
for p in index about whatsapp-link qr-code size-calculator image-compressor \
         discount-calculator caption-generator profit-calculator price-calculator \
         invoice-generator whatsapp-messages privacy contact message; do
  [ "$p" = index ] && u=https://waslatools.pages.dev/ || u=https://waslatools.pages.dev/$p
  printf '%s %s\n' "$p" "$(curl -sS -o /dev/null -w '%{http_code}' "$u")"
done
curl -sS https://waslatools.pages.dev/about | grep -o 'rel="canonical" href="[^"]*"'
curl -sS -o /dev/null -w '%{http_code}\n' https://waslatools.pages.dev/og/index.jpg
curl -sS https://waslatools.pages.dev/robots.txt
```

Then in a browser: generate a WhatsApp link on `/whatsapp-link` (number `01021569998`, Egypt) and
confirm the link and the QR appear; build a message and open it — the shop name, the text and the
`wa.me` reply button must all be right; the console must be clean.
