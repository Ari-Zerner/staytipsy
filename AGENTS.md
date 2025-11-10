# Repository Guidelines

## Project Structure & Module Organization
- Source lives in `src/` with `main.ts` as the browser entry and `styles.css` for shared theming; keep view-specific styles next to their components.
- Static HTML stays in `index.html`; add `public/` for any assets that must be copied verbatim during builds.
- Create feature directories (for example `src/features/cocktails/`) that expose a single `index.ts` barrel so imports remain shallow.
- Co-locate tests in `src/__tests__` or alongside the module as `*.test.ts` to keep context nearby.

## Build, Test, and Development Commands
```bash
npm run dev      # Launches Vite dev server on http://localhost:5173
npm run build    # Type-checks via tsc then produces a production bundle in dist/
npm run preview  # Serves the built bundle locally for smoke testing
npm run lint     # Runs ESLint with @typescript-eslint rules
npm run test     # Executes the Vitest suite once (CI-safe)
```

## Coding Style & Naming Conventions
- Stick to modern TypeScript (ES2020 modules, strict mode on) and prefer functional components/modules over global scripts.
- Use 2-space indentation, camelCase for functions/variables, PascalCase for components/types, and SCREAMING_SNAKE_CASE for environment constants.
- Run `npm run lint` before pushing; the config blocks unsafe any usage and enforces explicit return types on exported functions.
- Keep CSS utility classes kebab-case (e.g., `.button-primary`).

## Testing Guidelines
- Write unit tests with Vitest; mirror the module name (`main.test.ts`) and use `describe`/`it` blocks that read as sentences.
- Favor shallow DOM testing with the DOM Testing Library; stub network requests with `vi.spyOn`.
- Add regression tests when touching core rendering paths; target at least basic happy-path coverage before merging.

## Commit & Pull Request Guidelines
- Follow Conventional Commits (`feat: add cocktail card`, `fix: correct ABV calculation`) so changelogs can be generated automatically later.
- Scope each PR to one feature or fix, reference the issue ID in the description, and include screenshots or GIFs for UI-facing updates.
- Confirm `npm run lint` and `npm run test` succeed locally before requesting review; note any intentionally skipped tests in the PR body.
