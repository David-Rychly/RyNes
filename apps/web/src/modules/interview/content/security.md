## How do you prevent XSS attacks?

> How do you prevent XSS attacks in JavaScript applications?

XSS is an attacker getting **their script to run in your page**, usually through user input rendered as HTML. Defences, in layers:

1. **Escape output by default.** React escapes text in JSX, so `{comment}` is safe.
2. **Avoid raw HTML sinks**: `dangerouslySetInnerHTML`, `innerHTML`, `document.write`, `eval`. If you must render user HTML (rich text), sanitise it with **DOMPurify** first.
3. **Validate URLs**: `href={userUrl}` can be `javascript:…`; allow only `http(s):`.
4. Add a **Content Security Policy** so injected scripts don't run even if something slips through.
5. Keep session tokens in **`httpOnly` cookies**, so a successful XSS can't steal them.

```tsx
<p>{comment.text}</p>                                              // safe: escaped
<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html) }} /> // only with sanitising
const safeHref = /^https?:\/\//.test(url) ? url : "#";
```

### In plain words

Never let user input become code. React escapes text by default, so you're mostly safe until someone reaches for `dangerouslySetInnerHTML` or puts a user URL in an `href`. If you really need user HTML, sanitise it, and add a CSP as a safety net.

### Go deeper

The kinds: *stored* (saved in the database), *reflected* (from the URL) and *DOM-based* (client code writes untrusted data into a sink). Trusted Types (`require-trusted-types-for 'script'` in CSP) make the browser reject raw strings in dangerous sinks, which enforces sanitising across the codebase.

## What is a Content Security Policy, and how does it affect JavaScript?

> What is Content Security Policy and how does it affect JavaScript?

CSP is an HTTP header that tells the browser **which sources may load and run** scripts, styles, images, frames and connections. With a strict policy, inline scripts, `eval` and scripts from unknown domains are blocked, which stops most XSS.

```http
Content-Security-Policy:
  default-src 'self';
  script-src 'self' 'nonce-r4nd0m' 'strict-dynamic';
  connect-src 'self' https://api.example.com;
  img-src 'self' data: https:;
  frame-ancestors 'none';
```

Effects on your JavaScript: no inline `<script>` or `onclick="…"` attributes unless they have a nonce or hash, no `eval` or `new Function` (some libraries need `'unsafe-eval'`), and `fetch` only to the allowed `connect-src` origins.

### In plain words

A header telling the browser which scripts, styles and connections are allowed. Injected scripts just don't run. The catch: no inline scripts or `eval` unless you allow them explicitly.

### Go deeper

Roll it out with `Content-Security-Policy-Report-Only` first and collect violation reports, then enforce. Nonces must be random per response, which makes pages dynamic. `frame-ancestors` replaces `X-Frame-Options` against clickjacking.

## How does JWT authentication work?

> JWT Authentication (API & Tools topics list)

A JWT is a signed token with three base64url parts: `header.payload.signature`. After sign-in, the server issues one containing claims (`sub` user id, `role`, `exp` expiry), signed with a secret (HS256) or a private key (RS256/ES256). On each request the client sends it, and the server **verifies the signature and expiry**, with no session lookup needed.

```ts
// Server: verify on every request
const claims = await verifyToken(token, secret); // checks signature + exp
if (!claims) return res.status(401).end();
req.user = { id: claims.sub, role: claims.role };
```

Where to keep it in the browser: an **`httpOnly`, `Secure`, `SameSite` cookie**, not localStorage, which any XSS can read. That's how this app works: the token is in an `httpOnly` cookie, and the server reads it and calls the API.

### In plain words

After sign-in, the server hands you a signed token containing your id, role and expiry. You send it with every request, and the server just verifies the signature, with no session lookup. Anyone can read the payload, so no secrets in it, and keep it in an `httpOnly` cookie, not localStorage.

### Go deeper

The payload is **readable by anyone**, only signed, so never put secrets in it. JWTs can't be revoked before expiry on their own, so use short lifetimes plus a refresh token, or check the user on each request as this app's API does, so a deleted account is locked out at once. Always pin the algorithm when verifying (the classic `alg: none` attack).

## How do you handle authentication, authorisation and protected routes?

> How do you handle authentication and authorization in frontend apps?
> How would you handle authentication and protected routes?

**Authentication** is who you are (signing in); **authorisation** is what you may do. On the frontend:

1. Sign in through the backend or an identity provider (OAuth/OIDC), and keep the session in an `httpOnly` cookie.
2. **Protect routes** before rendering: a check in middleware or proxy, or in route loaders, that redirects to `/login?next=…` when there's no valid session. Don't render the page and *then* redirect, which flashes private content.
3. Expose the user (id, name, role) to components through context or a server call.
4. Handle expiry: on a `401`, refresh the token or send the user to sign in.

```ts
// Next.js proxy: the gate in front of every page
export async function proxy(request: NextRequest) {
  const token = request.cookies.get("session")?.value;
  if (token && (await verifyToken(token, secret))) return NextResponse.next();
  return NextResponse.redirect(new URL(`/login?next=${request.nextUrl.pathname}`, request.url));
}
```

The key point: **the frontend check is for user experience only.** The API must check authentication and permissions on every request, because anyone can call it directly.

### In plain words

Authentication is who you are, authorisation is what you can do. Guard routes before rendering (in middleware or the proxy) so private pages never flash. But the real check is the API on every request; hiding a button isn't security.
## How would you implement role-based access control (RBAC)?

> How would you implement role-based access control (RBAC)?

Users have roles, and roles grant permissions. Check **permissions** in code, not role names, so adding a role doesn't mean finding every `if (role === "admin")`.

```ts
const PERMISSIONS = {
  admin: ["tasks:write", "users:manage", "interview:read"],
  member: ["tasks:write"],
  guest: [],
} as const satisfies Record<Role, readonly string[]>;

type Permission = (typeof PERMISSIONS)[Role][number];

const can = (user: User, permission: Permission) =>
  (PERMISSIONS[user.role] as readonly Permission[]).includes(permission);

// UI: hide or disable what the user can't do
{can(user, "users:manage") && <AccountsCard />}

// API: enforce it, always
router.delete("/users/:id", requirePermission("users:manage"), removeUser);
```

On the frontend, RBAC decides what to **show** (menu items, buttons, routes); on the backend it decides what's **allowed**. This app does both: the Interview prep page is in the menu only for admins, and the proxy turns other roles away from its URL.

### In plain words

Roles map to permissions, and code checks permissions, not role names, so adding a role doesn't mean hunting for every `role === "admin"`. The UI uses it to hide things; the API uses it to actually say no.

### Go deeper

For per-resource rules ("only the owner can edit this task") you need attribute-based checks (ABAC) or policies (CASL, OPA). Send permissions with the session so the UI doesn't hard-code role logic. Hiding a button isn't security.

## How do you handle sensitive user data on the client securely?

> How do you ensure secure handling of sensitive user data on the client side?

- **Don't keep it if you don't need it.** The best secret on the client is no secret. API keys belong on the server.
- Use **HTTPS** everywhere, with HSTS.
- Keep tokens in **`httpOnly` cookies**, not localStorage. Clear sensitive state on sign-out (and in other tabs).
- Don't log sensitive data, and scrub it from error reports and analytics (Sentry `beforeSend`). Don't put it in URLs, where it ends up in logs and the `Referer` header.
- Prevent XSS (escaping, CSP), since XSS can read anything the page can.
- Use `autocomplete="off"` or `one-time-code` where appropriate, and `Cache-Control: no-store` for pages with personal data.
- Validate and authorise on the server; never trust the client.

### In plain words

Don't keep secrets in the frontend at all; API keys belong on the server. Use HTTPS, `httpOnly` cookies for tokens, keep personal data out of URLs and logs, and clear everything on sign-out.

### Go deeper

The Web Crypto API (`crypto.subtle`) can encrypt data stored locally, but the key has to live somewhere: client-side encryption protects data at rest on a lost device, not against XSS. Watch third-party scripts, which run with full access to the page (supply-chain risk); use Subresource Integrity and as few of them as possible.
