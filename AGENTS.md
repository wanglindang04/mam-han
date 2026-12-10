# Project instructions

- This project is a React + TypeScript static SPA built with Vite, as requested by the user. Do not restore Next.js or server rendering.
- Entry point: `index.html` → `src/main.tsx` → `src/App.tsx`; route views live in `src/pages`.
- Use `react-router-dom` for page navigation. Keep learning data, graphics and business logic separate from UI components.
- Styles: Tailwind v4 via `@tailwindcss/vite`, `src/styles/tokens.css`, `globals.css`, `adventure.css`.
- `npm run build` checks TypeScript and outputs static files in `dist/`. `npm run preview` is only a local preview.
- Preserve the original illustration sources and provenance. Do not copy proprietary assets from the reference website.
- Validate meaningful UI changes with the existing Playwright CLI browser script in `scripts/qa-browser.js`.

## Architecture and coding

- Keep the backend in `backend/` as a modular NestJS API with Neon PostgreSQL. Follow the conventions adopted from the [dotnet10-postgres-api-base reference](https://github.com/wanglindang04/dotnet10-postgres-api-base): versioned routes under `/api/v1`, request validation, OpenAPI, permission checks, and liveness/readiness endpoints.
- Split files and React components by responsibility. Keep controllers focused on HTTP, business rules in their feature modules, and database access out of UI components. Reuse existing components, services, and utilities when they fit.
- Write readable logic with descriptive names and explicit data flow. Keep functions and components focused. Avoid oversized files, dense one-liners, and abstractions that add indirection without simplifying the code.
- Avoid N+1 queries. Fetch related rows with joins, projections, or batched queries. Keep lists bounded and paginate when appropriate. Use indexes for frequently filtered or sorted queries and verify important access paths. Use transactions and database constraints where concurrent writes affect consistency.
- Keep Neon connection strings and other credentials in server-side environment configuration. Keep secrets out of source control, frontend bundles, and logs.
- Match the existing Mầm Hán interface. Reuse its design tokens, typography, UI components, and original illustrations. Check responsive layout and keyboard interaction when changing UI.
- Give each page that benefits from a large illustration its own scene. Generate new artwork as needed using the Mầm Hán art direction, and keep repeated art to shared identity elements such as the logo and mascot mark. Choose illustration placements that support the task and record the source and prompt in the asset manifest.

## Spec, progress, and documentation

- Use `HanziWorld_Product_Spec.md` as the product source of truth. Track implementation tasks and requirement IDs in the single checklist at `docs/PROGRESS.md`.
- Update the checklist as work lands. Check off only the scope that has been implemented and verified. Record test results and any remaining gaps in the same file.
- Document each completed feature briefly. Describe how to use it and update the relevant setup, API, or screen documentation as part of the change.
