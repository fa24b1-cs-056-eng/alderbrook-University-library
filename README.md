# Alderbrook University Library

The existing ten screens are connected by `library-app.js`; their original layouts, styles, and image files remain in place. Open `index.html` to enter through the home screen.

## Run locally

Serve this folder over `localhost` (for example, with the VS Code Live Server extension) and open its local URL. Browser-based account creation uses Web Crypto for password hashing, so use `localhost` or another secure origin rather than opening the HTML files directly.

## First use

- Students create an account from **Sign Up**, then sign in with their university email or student ID.
- The first visit to the Admin Dashboard asks for the first administrator email and a password. Subsequent visits require that account to sign in.
- The Admin Dashboard's **Catalog New Book** control opens its book, student, reservation, and circulation management actions.

## Local data and security

Accounts, catalogue changes, reservations, and loans are stored in the current browser's `localStorage`; unremembered sign-in sessions use `sessionStorage`. Data is not shared between browsers or devices and is removed when that browser's site data is cleared.

This is a browser-only prototype, not a production library system. Client-side role checks and browser storage do not provide server-enforced access control, shared accounts, backups, or a trusted database. Deploy behind a real authentication service and server-side database before using real student information.
