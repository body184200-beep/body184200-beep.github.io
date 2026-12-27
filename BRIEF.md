# Wasla (وصلة) — brief for an AI coding assistant

You are picking up a finished, static marketing + tools site. Read this file before touching anything. It tells you what the site is, what must not change, and where each kind of change belongs.

## 1. What this is

Wasla (Arabic for "connection") is a free, Arabic-language tool site for small sellers in Egypt who sell on WhatsApp and Instagram: clothes resellers, home bakers, hand-made shops. The audience is non-technical, mostly on Android phones, often on slow connections.

Every tool runs entirely in the visitor's browser. There is no backend, no account, no upload, no database: numbers are computed in JavaScript, images and invoices are drawn on a `<canvas>` and downloaded as PNG. Nothing the visitor types leaves the device. That promise is stated on `privacy.html` and must stay true.

The site is hosted on GitHub Pages from the `main` branch of `body184200-beep/body184200-beep.github.io`; `sitemap.xml` and `robots.txt` are committed for search engines. Visitors arrive from Google and from WhatsApp shares.

Language: Arabic, RTL, **Egyptian colloquial dialect** (not Modern Standard Arabic). Short sentences, plain words, no marketing fluff, no exclamation spam.

## 2. Hard constraints — do not break these

1. **No framework, no build step, no npm, no bundler.** Plain HTML, one stylesheet, plain JavaScript files loaded with `<script src>`. There is no package.json, no compile, no minify step. What is in the folder is what ships.
2. **Everything must open from `file://`.** Double-click `index.html` and the whole site works: all paths are relative (`style.css`, `js/…`, `fonts/…`), no absolute `/…` paths, no server-side includes. It must also work when served from any static host at any path.
3. **Do not change tool behaviour.** `js/*.js` and `common.js` hold the calculation logic and are treated as frozen. Same element ids, same DOM expectations, same numbers, same messages. Presentation work goes in `style.css` and `js/ui.js`.
4. **Arabic RTL on every page:** `<html lang="ar" dir="rtl">`. Do not flip to LTR, do not add `dir="ltr"` except on numeric inputs that need it (phone numbers, URLs).
5. **Western digits only** in visible text: `0-9`, never Arabic-Indic `٠١٢٣٤٥٦٧٨٩`. That includes numbers inside Arabic sentences: `وفرت 67% من الحجم`, `26 ديسمبر 2026`, `175 جنيه`. User input is normalised by `toEnglish()` in `common.js`.
6. **Self-hosted Cairo font only.** `fonts/cairo-arabic.woff2` and `fonts/cairo-latin.woff2`, declared as two `@font-face` rules split by `unicode-range`. Never add a Google Fonts or CDN font link, and never replace these files with a different family.
7. **Green brand identity.** `--brand-500: #25D366` (WhatsApp green, the brand colour), `--brand-700: #0B6B3A` for text and buttons in light mode (`#7FE3A3` in dark). Do not re-theme the site to another hue.
8. **Light and dark must both pass WCAG AA.** Body text 4.5:1 against its background, large text and UI borders/icons 3:1. Dark mode is not an inversion: it has its own token block. Check any colour you add in both themes.
9. **Touch targets ≥ 44×44 px** for every link, button, chip, tab and segmented-control option.
10. **Inputs ≥ 16px font-size on mobile.** Smaller than 16px makes iOS Safari zoom on focus. This applies to `input`, `select`, `textarea`.
11. **No horizontal scrolling at 320px wide.** Nothing may overflow the viewport; wide tables get their own scroll container instead.
12. **Spacing scale:** `--s1: 4px`, `--s2: 8px`, `--s3: 12px`, `--s4: 16px`, `--s5: 24px`. Use these tokens for padding and gaps inside components instead of inventing values.
13. **`localStorage` holds exactly one key: `wasla-theme`** (`"light"` or `"dark"`). No cookies, no analytics, no other storage, no session ids. This is promised on the privacy page.
14. **Keep the ad slots, the SEO copy and the FAQs.** `<div class="ad">مساحة إعلانية</div>` are reserved ad positions; the `<details>` FAQ blocks and the descriptive text are written for search traffic and for the visitor's trust. They are content, not decoration — do not delete or "clean up" them.
15. **No new external requests.** Every asset is local. The single exception already in the site is the `qrcodejs` library loaded from `cdnjs.cloudflare.com` on `qr-code.html` and `whatsapp-link.html`; that dependency is disclosed in `privacy.html` and both pages degrade gracefully (a message appears if the library fails). Keep the tag and keep the fallback.

## 3. File structure

```
index.html                 home: hero + WhatsApp number form + the 9 tools in 2 groups + why + FAQ
whatsapp-link.html         tool: wa.me link builder with a ready message + QR
qr-code.html               tool: QR code for a link or text, colour choice, PNG download
size-calculator.html       tool: clothes size from height and weight
image-compressor.html      tool: compress an image in the browser, before/after, PNG/JPG download
discount-calculator.html   tool: price after discount and shipping
caption-generator.html     tool: 3 ready Instagram/WhatsApp captions with copy buttons
profit-calculator.html     tool: net profit after cost, shipping and commission
invoice-generator.html     tool: simple invoice, Arabic date, PNG download
whatsapp-messages.html     tool: 3 ready seller messages (order confirmation, shipping, follow-up)
message.html              customer-facing page: the seller's message from the link + a WhatsApp reply button (noindex, not in nav or sitemap)
about.html                 content: من نحن
privacy.html               content: سياسة الخصوصية
contact.html               content: اتصل بنا

style.css                  the only stylesheet: tokens, layout, components, both themes, print, reduced motion
common.js                  shared helpers + theme handling (frozen behaviour)
js/<page>.js               one file per tool with that tool's logic (frozen behaviour)
js/message.js             message page reader + the message-link builder on whatsapp-link.html (new file, no existing logic touched)
js/ui.js                   presentation layer added on top: live previews, states, tabs, sticky bar
fonts/cairo-arabic.woff2   Arabic subset of Cairo
fonts/cairo-latin.woff2    Latin subset of Cairo
fonts/OFL.txt              Cairo licence (SIL Open Font License) — keep it with the fonts
favicon.svg, favicon.ico   site icons
robots.txt, sitemap.xml    search engine files
README.md                  short project readme (Arabic)
BRIEF.md                   this file
```

Every page loads, in this order: `common.js`, then its own `js/<page>.js`, then `js/ui.js`.

## 4. The pages and their key elements

| File | Purpose | Important ids |
| --- | --- | --- |
| `index.html` | Home, entry point for search traffic; number form builds a wa.me link and hands off to the link tool | `homeWaForm`, `homeWaPhone`, `homeWaHint` |
| `whatsapp-link.html` | Build a `wa.me` link with a prefilled message; accepts `?phone=` from the home form | `waForm`, `waPhone`, `waCountry`, `waText`, `waLink`, `waCopy`, `waOpen`, `waCanvas`, `waDownload`, `waPhoneHint` |
| `qr-code.html` | QR for text or a URL, 5 colour swatches + custom colour, download enabled only when there is text | `qrText`, `qrColor`, `qrCanvas`, `qrDownload` |
| `size-calculator.html` | Size from height + weight, male/female segmented control, size table with the matching column highlighted | `sizeForm`, `height`, `weight`, `gender`, `sizeValue`, `sizeNote`, `sizeResult` |
| `image-compressor.html` | Local image compression with quality slider, before/after previews, size line | `imgFile`, `imgQuality`, `qualityValue`, `imgPreview`, `imgBefore`, `imgFileName`, `sizeBefore`, `sizeAfter`, `imgDownload` |
| `discount-calculator.html` | Final price after discount and shipping | `discForm`, `price`, `percent`, `shipping`, `total`, `saved`, `after` |
| `caption-generator.html` | Three ready captions from product type + name + price | `capForm`, `capType`, `capName`, `capPrice`, `captions` |
| `profit-calculator.html` | Net profit, profit %, commission and total cost; red loss state | `profitForm`, `sellPrice`, `buyCost`, `shipCost`, `feePct`, `feeFixed`, `netProfit`, `profitPct`, `feeValue`, `totalCost`, `profitResult` |
| `invoice-generator.html` | Invoice with item rows, Arabic date line, total, PNG download, mobile sticky total bar | `invStore`, `invCustomer`, `invDate`, `invDateAr`, `invNumber`, `invItems`, `invAdd`, `invShip`, `invTotal`, `invDownload`, `invSticky`, `invStickyTotal`, `invStickyDownload` |
| `whatsapp-messages.html` | Three seller messages behind three tabs, sharing customer name + order number | `sharedName`, `sharedNum`, `.tab`, `.panel`, `orderPreview`, `shipPreview`, `followPreview` |
| `message.html` | What the customer opens from a seller's message link: the message, the shop name, a reply button. Reads `?to=`, `?n=`, `?m=` (base64url). Not in the nav, not in the sitemap, `noindex` | `viewCard`, `viewName`, `viewAvatar`, `viewText`, `viewReply`, `viewReplyNote`, `viewCopy`, `viewShare`, `viewEmpty` |
| `about.html` | Who is behind the site, why it exists | — |
| `privacy.html` | What is stored (only the theme), the CDN disclosure | — |
| `contact.html` | How to reach the owner, what to include in a bug report | — |

## 5. How the shared shell works

- Each page carries its own copy of the header (logo, theme toggle, nav) and footer. They are static markup, repeated in all 13 files, and must stay identical across pages: if you change a nav label or add a page, change it in **all 13** files plus `sitemap.xml`.
- `common.js` reads `wasla-theme` from `localStorage`, applies it to `<html data-theme>`, falls back to `prefers-color-scheme`, wires the toggle, redirects old `#hash` URLs to the current pages, and exposes the shared helpers used by the tools: `$`, `say`, `show`, `toEnglish`, `num`, `money`, `drawQR`, `qrError`, `downloadCanvas`.
- `js/ui.js` is the presentation layer added on top of the frozen tool logic. It does not compute anything: it mirrors results into the new markup, adds live states, keyboard-friendly tabs, the segmented control, the colour swatches, the invoice Arabic date line and the mobile sticky bar, and the home form hand-off. It talks to the tool code only through the existing ids and by dispatching `input` events.

## 6. Design system in `style.css`

- **Tokens** live at the top: colour (`--brand-*`, `--bg`, `--surface`, `--surface-2`, `--ink`, `--ink-2`, `--muted`, `--line`, `--field*`, `--red*`, `--ok*`, `--focus`), radii (`--r-sm 10`, `--r-md 14`, `--r-lg 20`, `--r-xl 28`), shadows (`--shadow-1/2/3`), `--header-h`, `--maxw: 1120px`, and the spacing scale `--s1…--s5`. Dark mode overrides the colour tokens in one `html[data-theme="dark"]` block.
- **Layout**: `.wrap` centres content at `--maxw` with page gutters. `.page-head` is the compact tool-page header; `.hero` + `.hero-grid` is the home hero.
- **Components**: `.btn` (`.line` = outlined, `.block` = full width), `.fld` (label + field + hint), `.result-card` (green tinted answer block), `.seg`/`.seg-btn` (segmented control), `.tab`/`.panel` (message tabs), `.swatches`/`.swatch` (QR colours), `.compare` (before/after), `.tool-card` (home tool card), `.grp-title` (tool group heading), `.sticky-bar` (mobile invoice total), `.ad`, `.faq-card`, `.file-drop`/`.file-input` (replaces the raw file input).
- **Append-only file.** The stylesheet is organised oldest-first and later rules win. Add new rules at the end of the file in a labelled section; editing an earlier block for the same selector can be silently overridden.

## 7. Where to change what

| You want to change | Go to |
| --- | --- |
| Colours, both themes | `style.css`, the `:root` and `html[data-theme="dark"]` blocks at the top |
| Font, weights | the two `@font-face` rules at the top of `style.css` + `fonts/` (keep the `unicode-range` split and the licence file) |
| Spacing rhythm | `--s1…--s5` in `style.css` |
| A nav item, logo, footer link | all 13 HTML files + `sitemap.xml` if a page was added |
| Home page sections and order | `index.html`, with the home-specific CSS near the end of `style.css` |
| Tool wording, labels, hints, FAQ text | that tool's `.html` file |
| A tool's numbers or validation messages | that tool's `js/<page>.js` — only when the change is explicitly requested, then re-verify the outputs |
| Live states, previews, tabs, sticky bar | `js/ui.js` |
| Theme behaviour, shared helpers | `common.js` — treat as frozen |
| Meta title/description/OG/canonical | the `<head>` of the page |
| A new tool page | copy an existing tool page, add `js/<name>.js`, add the nav link to all 13 pages, add the URL to `sitemap.xml` |

## 8. Check before you hand anything back

1. Open all 13 pages from `file://` **and** over a local static server; the console must be clean on every page.
2. Widths 320 / 390 / 768 / 1280: no horizontal scrollbar, nothing clipped, no layout hole.
3. Both themes: read the body text, the muted text, borders, buttons, chips, result cards, the sticky bar.
4. Keyboard only: tab through a page, the focus ring is visible on every control, the skip link works, the theme button is reachable.
5. Fill each tool once and confirm the same outputs as before your change (see the numbers below).
6. Invoice: mobile shows the sticky total bar **only**; desktop shows the inline total + download **only**.
7. WhatsApp messages: three tabs, exactly one panel visible, the shared name/order fields feed all three previews.
8. Image compressor: choose a file, move the quality slider, both previews and the size line update.
9. Zoom to 200% and to 320px width: no overlapping text or controls.

Known-good numbers to compare against: discount 500 with 20% and 50 shipping → 400 final, 100 saved; profit 500 sell / 250 cost / 50 shipping / 5% / 0 fixed → 175 net, 35% of sale, fee 25, cost 325; sizes 170 cm / 70 kg → M male, L female; invoice 2 × 150 + 50 shipping → 350 total; image compressor on a ~43 KB photo at 70% → ~14 KB, "وفرت 67%".

## 9. Gotchas

- `style.css` is append-only in effect: the same selector later in the file wins. When a rule "doesn't apply", check for a later block.
- In `whatsapp-messages.html` the three message panels are siblings; exactly one has the `.hidden` class removed at a time. Do not render all three.
- On mobile the invoice download button in the sticky bar clicks `#invDownload`. `#invDownload` is hidden with `display:none` below 860px on purpose — keep it in the DOM, because a programmatic click on a hidden element still fires its handler.
- Digits: use `toEnglish()` / `num()` / `money()` from `common.js` so user input and output stay Western.
- The contact address `info@example.com` is intentionally left as-is. The owner must supply a real address before launch: do not invent one and do not replace it with a placeholder such as `[YOUR EMAIL]`.
- The ad slots are empty boxes on purpose; they are inventory, not unfinished design.

## 10. Changes on 27/12/2026

- `style.css`: new section at the end (field spacing, home grid, three-column message tabs, 44px targets).
- `js/ui.js` sections 10-12: scroll to off-screen errors; block invoice download when a priced item has no name; "share" button for messages and captions (only where `navigator.share` exists).
- `js/invoice-generator.js`: the PNG now uses Cairo (font string only, no logic change).
- All pages: the font preload is skipped on `file://` to keep the console clean.
- Later the same day: new home page (scoped under `body.home`), single-row header from 1100px, green tool-page header, live invoice preview (ui.js section 14 reuses `drawInvoice`).
- qrcodejs tag moved to end of body (no longer blocks first paint). ui.js section 15: "all tools" bottom sheet below 1100px.
- Added `price-calculator.html` + `js/price-calculator.js` (nav, home, sitemap, README, about updated). Share images live in `og/<page>.jpg`; absolute URLs use the github.io address, update them with the domain.

## 11. Changes on 27/12/2026 (later)

- New `message.html` + `js/message.js`: the seller shares a link that carries their message in the URL (`?to=<phone>&n=<shop>&m=<message>`, `n`/`m` base64url UTF-8). The page shows the message as a WhatsApp-style incoming bubble with the shop name, and a reply button that opens `wa.me/<phone>`. The message is decoded client-side with a fatal UTF-8 decode, so a cut-off link shows a clear "اللينك ده مش كامل" state instead of broken text. No backend, nothing stored.
- `whatsapp-link.html`: new card «رسالة توصل للعميل الأول» (`msgForm`, `msgBiz`, `msgCountry`, `msgPhone`, `msgBody`, `msgLink`, `msgCopyLink`, `msgOpen`, `msgShare`) plus one FAQ entry. The plain `wa.me` link and its QR are unchanged.
- `message.html` is deliberately **not** in the nav, the sitemap or the home page: it is a personal page, `noindex, nofollow`, and its header is logo + theme toggle only (no tool nav) because the customer should see the message, not the site menu. Long messages make long URLs, so there is no QR for the message page; the QR stays on the plain `wa.me` link.
- `style.css`: new `.msg-*` block at the end for the message page.
