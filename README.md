# 2-step lander (flat files, for Vercel)

All files sit in one flat folder (no subfolders), so GitHub drag-and-drop upload works.

## Screen map

| Screen | Text (`config.js`) | Layout | Styles (`styles.css` block) | Logic (`app.js`) |
|---|---|---|---|---|
| Step 1: Open in Browser | `step-1-open-in-browser` | `index.html` → `step-1-open-in-browser` | `step-1-open-in-browser` | `step-1-open-in-browser` (pop-out + 1.5s fallback) |
| Step 2: Offer page | `step-2-offer` (offer link is `CTA_URL` at the top) | `step2.html` → `step-2-offer` | `step-2-offer` | `step-2-offer` (sets the CTA links) |

Colors and fonts are in the `tokens` block at the top of `styles.css`.

## Files
- `index.html`: step 1, the "Open in Browser" card.
- `step2.html`: step 2, the Christmas offer page (hero image, how-it-works list, Start Now).
- `config.js`: `CTA_URL` (default `https://linkthem.net/?offer_id=3304&aff_id=20355`) and all visible text.
- `styles.css`: the look of both steps.
- `app.js`: fills in the text, runs the pop-out, and carries URL parameters along.
- `hero.png`: step 2 Christmas image (neutral gift, no brand, no amount).
- `logo.png`: neutral placeholder used as the browser tab icon. Swap in your own under the same name.
- `vercel.json`: `{ "cleanUrls": true }`, so step 2 is also at `/step2`.

## How it works
- **Step 1** (`/`): Continue tries to open step 2 outside TikTok's in-app browser: `x-safari-https://` on iPhone, `intent://...#Intent;scheme=https;end;` on Android. If the page is still visible after about 1.5s, it quietly goes to step 2 normally. On desktop it goes straight to step 2.
- **Step 2** (`/step2`): the hero image and Start Now both open `CTA_URL` in a new tab.
- URL parameters (`source`, `ttclid`, etc.) are carried from step 1 to step 2 and on to `CTA_URL`.

## Deploy
1. Create a GitHub repo. Open the unzipped folder, select everything inside it and drag it onto GitHub's upload page in Chrome or Edge (dragging keeps files at the top level). Commit.
2. Vercel → Add New Project → import the repo → Deploy. No framework or build step.
3. Open the `.vercel.app` link.

## Keep it honest
No promised cash amounts, countdowns, fake scarcity, or other companies' names, logos or colors.
