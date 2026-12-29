# Security policy

## Reporting a vulnerability

Please **do not open a public issue** for security problems.

Report it privately through GitHub instead: on this repository, go to **Security → Report a vulnerability**. You'll get a reply as soon as possible. If the report is confirmed, a fix is released and you're credited, unless you'd rather not be.

## Scope

Vision Board 2027 is a client-side app. It has no accounts, and photos and board content never leave the browser. The only server code is an anonymous usage counter. The relevant areas are:

- the HTTP security headers and Content-Security-Policy (`next.config.ts`);
- the usage counter `POST /api/event` (`app/api/event/route.ts`, `lib/events.ts`): same-origin only, a strict allowlist of event names, a 1 KB body limit and a rate limit keyed on a hashed IP;
- how untrusted input is handled: uploaded images, drag-and-drop data and the saved board in IndexedDB (`lib/upload.ts` and `lib/sanitize.ts`);
- dependencies, which Dependabot and `npm audit` in CI keep up to date.
