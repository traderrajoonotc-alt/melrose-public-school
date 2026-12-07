# Melrose Public School PWA

A responsive, installable, offline-first website for Melrose Public School built with React and Vite.

## Offline behavior

- The production build is precached by a service worker.
- The app can be used after the first successful visit without internet.
- Online navigation and assets are refreshed with a network-first cache strategy.
- When a new GitHub deployment is available, the app shows an **Update now** prompt.

## Local development

```bash
npm install
npm run dev
```

The local development site runs at `http://localhost:5173/`.

## Validation

```bash
npm run lint
npm run build
npm run preview
```

## GitHub Pages deployment

1. Create a GitHub repository named `melrose-public-school`.
2. Push the `main` branch.
3. In **Settings → Pages**, set **Source** to **GitHub Actions**.
4. Every push to `main` builds and deploys the PWA automatically.

Use a project URL in this format:

`https://USERNAME.github.io/melrose-public-school/`

Future patches require only a commit and push to `main`; installed devices detect and offer the update when they reconnect to the internet.
