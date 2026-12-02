# Side Quest

A small arcade by Zekai Chen, built with SvelteKit (Svelte 5) for CS5610 (Project 3). It has a mini crossword, 2048, and two-player Battleship with accounts.

## Pages

- `/` – landing page
- `/crossword` – 5×5 mini crossword
- `/2048` – 2048, played with the arrow keys, the on-screen keys, or by swiping on a touch screen
- `/games/battleship` – the games waiting for a second player and the games you are playing in
- `/games/battleship/{id}` – one game, with your fleet and the enemy waters
- `/login` and `/register` – log in or create an account
- `/about` and `/contact`

## How it fits together

- **Game rules:** the rules of 2048 and Battleship live in a separate package, [`@aminuose/arcade-core`](https://www.npmjs.com/package/@aminuose/arcade-core), which this app installs from npm.
- **Backend:** accounts, sessions, and games are handled by [zekaichen-arcade-api](https://github.com/AMINUOSE/zekaichen-arcade-api). The browser never calls it directly: every request goes through this SvelteKit server, in `load` functions, form actions, and the `hooks.server.js` file.
- **Login:** the session token is kept in an `httpOnly` cookie that scripts in the page cannot read.

## Structure

- `src/routes` – one folder per page
- `src/hooks.server.js` – works out who is logged in on every request
- `src/lib/server` – code that only runs on the server: the API client, the session cookie, and redirect safety
- `src/lib/components` – shared components, with `crossword/`, `game2048/`, and `battleship/` for each game
- `src/lib/state/game.svelte.js` – shared 2048 state
- `src/lib/data` – crossword, about, and contact content
- `src/lib/styles` – design tokens (colors, type scale, spacing, tile colors) and global styles

## Run it

```sh
npm install
npm run dev
```

Before `npm run dev`, create a file named `.env` in the project folder with the address of the API, with no slash at the end:

```
API_URL=http://localhost:3000
```

Use `https://zekaichen-arcade-api.onrender.com` to run against the deployed API instead. To serve a production build, run `npm run build` and then `npm start`; in production the `ORIGIN` variable must also be set to the public address of the app.
