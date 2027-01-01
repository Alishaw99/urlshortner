# Repository Guidelines

## Project Structure & Module Organization

This repository is currently a starter scaffold. The root contains `README.md`; application source, tests, assets, and package manifests have not been added yet. When implementation begins, keep the React client and Express server in clearly named directories such as `client/` and `server/`. Place tests next to the code they cover or in a dedicated `tests/` directory, and keep static assets with the client. Update this guide and the README when the layout or available scripts change.

## Build, Test, and Development Commands

No `package.json` or runnable project scripts are present yet. Once manifests are added, document the exact commands here and in the README. A typical setup may use:

- `npm install` to install dependencies.
- `npm run dev` to start local development services.
- `npm test` to run the test suite.
- `npm run build` to create production assets.

Run commands from the directory containing the relevant `package.json`.

## Coding Style & Naming Conventions

Use the formatting and lint rules configured by the project once those tools are introduced. Until then, use consistent two-space indentation for JavaScript, semicolons, and clear names: `camelCase` for variables and functions, `PascalCase` for React components, and descriptive kebab-case filenames where practical. Keep API routes and UI components focused, and avoid committing generated output or local environment files.

## Testing Guidelines

There is no test framework or test suite in the current scaffold. Add tests alongside new behavior and use the framework selected by the project. Name tests after the module or behavior they cover (for example, `short-url.test.js`). Include coverage for URL creation, redirects, invalid input, and relevant React interactions as those features are implemented.

## Commit & Pull Request Guidelines

The available history contains only `Initial commit - LinkForge`, so no established commit convention can be inferred. Use concise imperative commit subjects, such as `Add URL creation endpoint`. Pull requests should explain the change, list validation commands and results, link related issues when applicable, and include screenshots for visible UI changes.

## Security & Configuration

Never commit credentials, tokens, or `.env` files. Store required configuration in environment variables and provide safe placeholder values in `.env.example` when needed. Validate user-provided URLs before storing or redirecting to them.
