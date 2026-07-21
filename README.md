# Done / Shared

A small React Router todo app where each account sees only its own list and can choose which todos appear on the public wall.

## Run locally

```bash
bun install
bun run dev
```

## Verify

```bash
bun run test
bun run build
```

Authentication and todo data are stored server-side in Cloudflare D1. Passwords use salted PBKDF2 hashes, sessions are signed, and every private read or mutation is scoped to the authenticated owner. Only todos explicitly marked public appear on the wall.
