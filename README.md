# Happy New Year 2027 — React + Node.js

A responsive New Year celebration website built with **HTML, CSS, React, JavaScript, Node.js and Express**.

## Run locally

1. Install **Node.js 18 or newer**.
2. Extract the ZIP and open this folder in VS Code.
3. Open a terminal in this project folder.
4. Run:

```bash
npm install
npm run dev
```

5. Open **http://localhost:5173** in your browser.

Vite runs the React frontend on port 5173. Express runs the API on port 5000. Vite proxies `/api` requests to Express.

## Features

- Animated fireworks (tap/click the page to launch one).
- Countdown to January 1, 2027, based on the visitor's local time.
- Rotating New Year messages.
- Responsive dark navy and gold design.
- New Year wishes and message section.
- Share wish using the phone's share sheet or clipboard.
- Add/remove photos; up to 10 compressed images saved in browser localStorage.
- Editable sender signature, saved locally.
- Express API health endpoint and a persistent sample wish API.

## API endpoints

- `GET /api/health` — confirms the Node/Express server is running.
- `GET /api/wish` — reads `server/data/wish.json` (or a default wish).
- `POST /api/wish` — saves `{ "sender": "Your name", "message": "Your wish" }` to `server/data/wish.json`.

Example:

```bash
curl -X POST http://localhost:5000/api/wish \
  -H "Content-Type: application/json" \
  -d '{"sender":"Ayush","message":"Wishing everyone a wonderful 2027!"}'
```

## GitHub Pages

The frontend is configured for GitHub Pages at
https://ayushwaldeo.github.io/Happy-New-Year-/ . Pushing to `master` builds and
deploys the static site through GitHub Actions. GitHub Pages does not run the
Express API; photos and the sender signature are stored in each visitor's browser.
Deploy the API separately if the site needs server-backed features.

## Optional music

Put a royalty-free or public-domain MP3 named `new-year-music.mp3` in the project root. Press **Sound off** on the website to play it. Browsers require a user click before audio can start.

## Notes

- This starter is local-first. Photos and sender signature stay in the browser; they are not uploaded.
- The Express API is available during local development. The GitHub Pages deployment hosts only the frontend; deploy the API separately if you add server-backed frontend features.
