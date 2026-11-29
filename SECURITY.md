# Security

## Reporting a problem

Please do not open a public issue for security problems. Use GitHub's
**Report a vulnerability** button on this repository (Security tab), and we
will reply within a few days.

## What the app does to stay safe

- No accounts and no database. Your profile settings stay in your browser.
  Share links keep them in the URL `#hash`, which browsers never send to a server.
- The generator never writes to your GitHub account. You download the files
  and upload them yourself.
- All widget options are validated against a strict schema. Text is escaped before
  it goes into an SVG; colours, sizes and names must match fixed patterns.
- Icons are reduced to a whitelist of shape elements when the catalogue is built.
- Widget images are served with `Content-Security-Policy: default-src 'none'`,
  so even an SVG opened directly in a browser cannot run scripts.
- The server only talks to `api.github.com` and `avatars.githubusercontent.com`.
  It never fetches a URL you supply.
- The GitHub token is a fine-grained token with no permissions, kept server-side.
- Requests are rate-limited per IP; images are cached on the CDN.
- Workflows we generate for your repository pin every action to a commit SHA
  and ask only for `contents: write`.
