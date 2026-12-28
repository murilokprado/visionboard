# Security policy

## Reporting a vulnerability

Please **do not open a public issue** for security problems.

Report it privately through GitHub instead: on this repository, go to **Security → Report a vulnerability**. You'll get a reply as soon as possible. If the report is confirmed, a fix is released and you're credited, unless you'd rather not be.

## Scope

Vision Board 2027 is a fully client-side app. It has no accounts, no backend and no data leaves the browser. The relevant areas are:

- the HTTP security headers and Content-Security-Policy (`next.config.ts`);
- how untrusted input is handled: uploaded images, drag-and-drop data and the saved board in IndexedDB (`lib/upload.ts` and `lib/sanitize.ts`);
- dependencies, which Dependabot and `npm audit` in CI keep up to date.
