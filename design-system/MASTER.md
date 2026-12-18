# LongFu88 design system (premium refresh)

**Design read:** ASEAN casino editorial hub for adult players, Filmbox-inspired cinema-dark UI with LongFu88 red brand — not a generic AI purple SaaS look.

## Brand (unchanged)

- **Primary red:** `#dc2626`, bright `#ef4444`, deep `#991b1b`
- **Accent / CTA:** `#e11d48` (crimson)
- **Typography:** Outfit (display), DM Sans (body)
- **Tone:** 18+ editorial, affiliate disclosures visible, no fake “subscription” claims

## Premium layer (`css/premium-ui.css`)

- **Background:** `#070708` with subtle red ambient gradients
- **Surfaces:** `#161618` cards, glass header, poster tiles 2:3
- **Hero:** Cinema orb behind artwork, glowing primary CTA, meta row
- **Catalog:** 5-column poster grid on wide screens, hover “Explore hub”
- **Articles:** `body.blog-article` keeps light reading theme from base CSS

## Reference mapping (Filmbox → longf88)

| Reference | LongFu88 |
|-----------|----------|
| Dark streaming shell | Hub pages `body[data-page]:not(.blog-article)` |
| Hero feature + Watch Now | Cinema hero + Explore slots |
| Poster grid + badges | Recommendations + catalog poster tiles |
| Red brand glow | `--lf-glow` on `.btn--cinema` |