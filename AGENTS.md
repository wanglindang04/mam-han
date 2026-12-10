# Project instructions

- This project is a React + TypeScript static SPA built with Vite, as requested by the user. Do not restore Next.js or server rendering.
- Entry point: `index.html` → `src/main.tsx` → `src/App.tsx`; route views live in `src/pages`.
- Use `react-router-dom` for page navigation. Keep learning data, graphics and business logic separate from UI components.
- Styles: Tailwind v4 via `@tailwindcss/vite`, `src/styles/tokens.css`, `globals.css`, `adventure.css`.
- `npm run build` checks TypeScript and outputs static files in `dist/`. `npm run preview` is only a local preview.
- Preserve the original illustration sources and provenance. Do not copy proprietary assets from the reference website.
- Validate meaningful UI changes with the existing Playwright CLI browser script in `scripts/qa-browser.js`.
