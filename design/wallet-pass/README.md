# Wallet pass art

Images for the Executive Membership wallet pass (PRD: Style Forage digital member card), rendered from the
3D card on the home page so the two match. Regenerate with `npm run wallet:art` (set `CHROME_PATH` if
Puppeteer's own Chrome isn't installed).

## Colours (pass settings)

Same values as `PASS_COLORS` in `components/sections/memberCard.ts`.

| Setting | Value |
|---|---|
| Background | `#15252e` (the card's gunmetal) |
| Text (foreground) | `#e9eef1` |
| Labels | `#d9ad4d` (the card's gold) |

## Fields, in the same places as the site card

| Site card | Apple Wallet (store card) | Google Wallet (generic) | Sample |
|---|---|---|---|
| Top right | Header field, label `FOUNDING MEMBER` (`MEMBER` from No. 26) | Header | Nº 007 |
| Large figure | Primary field over `strip.png`, label `TRADE SAVINGS THIS YEAR` | Text module over `hero.png` | $1,140 |
| Bottom left | Secondary field, no label shown on the site card | Subheader | Fidelia H. |
| Bottom right | Secondary field, label `MEMBER SINCE` | Text module | Jan 2027 |
| Back | Back fields: Renewal, Lifetime trade savings, What counts, Your Concierge, Terms | Text modules / details | |
| Back QR | QR barcode: lookbook URL only, never the passcode | QR barcode | |

Wallet text uses the phone's own font: Cormorant Garamond appears on the pass only in these images (the
`logo` wordmark). Change message on iPhone: `Trade savings this year: %@`.
