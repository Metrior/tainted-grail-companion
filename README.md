# Tainted Grail Companion

A web companion for the **Tainted Grail** board game campaigns: The Fall of Avalon, The Last Knight, Age of Legends, Red Death and Kings of Ruin.

**Live site:** https://metrior.github.io/tainted-grail-companion/

## Features

- **Campaigns** – pick the active campaign on the home page; progress is stored per campaign in the browser.
- **Map** – all location cards on one board, hidden under animated fog of war. Click the fog to reveal a location, click a revealed location to hide it again, double-click to open its journal page. Locations with alternative versions can be swapped from the card menu.
- **Expedition Journal** – the campaign journal as a page-turning book (Rules, Locations and Book of Secrets), with location tabs, Book of Secrets verse search, full-screen reading, the skull coin and chapter cards.
- **Character stories** – character books with a tab per character.

## Development

```bash
npm install
npm run dev
```

Campaign data lives in `src/campaigns/`, PDFs and card images in `public/campaigns/<campaign>/`.

```bash
npm run build
npm run preview
```

Pushing to `main` builds the site and deploys it to GitHub Pages.

Tainted Grail is © Awaken Realms. This is an unofficial fan project.
