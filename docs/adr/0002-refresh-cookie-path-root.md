# 0002. Refresh token cookie is set with Path=/

- Status: Accepted
- Date: 2026-12-28

## Context

Nest set the `refresh_token` cookie with `Path=/auth`, so browsers only send it
to URLs under `/auth`. The Next.js frontend serves its pages at `/`, so:

- the logout server action (triggered from `/`) cannot read the refresh token
  and therefore cannot revoke it in the database;
- the silent refresh in `next-service/proxy.ts` never sees the refresh cookie on
  protected pages, so users are sent to the login page when the access cookie
  expires.

Google login sets the cookies directly from Nest in the browser, so a fix
confined to Next would not cover it.

## Options considered

1. **Nest sets the refresh cookie with `Path=/`.** One change in
   `auth-cookies.ts` (set and clear); covers every flow including Google login.
   The refresh token is then sent on every request to the site (still httpOnly).
2. **Next rewrites the path when copying cookies.** No Nest change, but does not
   cover Google login (Nest sets those cookies itself).
3. **Keep `Path=/auth`, put logout in a Next route under `/auth`.** No cookie
   change, but silent refresh on protected pages stays broken.

## Decision

Option 1, chosen by the user (it was the recommended option).

## Consequences

- `nest-service/src/auth/auth-cookies.ts`: refresh cookie `path: '/'` for both
  `setAuthCookies` and `clearAuthCookies` (clearing must use the same path).
- `next-service/proxy.ts`: the refresh cookie delete must use `path: '/'`.
- Browsers may still hold old `refresh_token` cookies with `Path=/auth`; they
  must be cleared once (DevTools, or log out/in) to avoid two cookies with the
  same name.
- The refresh token now travels with every request to the site, so it must never
  be logged and the Next server should keep treating it as opaque.
