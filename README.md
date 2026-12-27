# Laboratory

Personal productivity app for planning tasks, timing them and seeing how the day went. This is the frontend; it needs the `laboratory-api` Rails server.

## Run it locally

1. Install the Node version in `.tool-versions`.
2. Copy `.env.example` to `.env`. `VITE_API_URL` is the address of the running API.
3. Run `npm install`, then `npm run dev`.

## Check your work

- `npm run check:changed`: quick check while working. Types, plus lint and tests for uncommitted changes.
- `npm run linters`: full check before a pull request. It also fixes formatting and lint in place.

## Learn more

- `PRODUCT.md`: what the app is for, how it is used and what it does.
- `GLOSSARY.md`: what the app's terms mean.
- `docs/adr`: why past design decisions were made.
- `AGENTS.md`: conventions for code and pull requests.
