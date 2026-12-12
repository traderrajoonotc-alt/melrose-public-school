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

## PHP and MySQL Backend

The local XAMPP backend stores student records, admissions, results, result subjects, and fees in MariaDB.

1. Start Apache and MySQL from XAMPP.
2. Import `database.sql` in phpMyAdmin or run:
   ```powershell
   Get-Content -Raw .\database.sql | & "C:\xampp\mysql\bin\mysql.exe" -u root
   ```
3. Run the React app from this project:
   ```powershell
   npm run dev -- --bypass-lock
   ```
4. API files are available in `api/` under:
   `http://localhost/melrose public school/api/`

The frontend automatically loads SQL records on `localhost` and falls back to offline browser storage if the PHP API is unavailable.
