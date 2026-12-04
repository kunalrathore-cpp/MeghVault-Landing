# Session-aware navbar CTA

The navbar renders Get started by default and links to https://app.meghvault.cloud/auth.
scripts/modules/auth-cta.js checks https://api.meghvault.cloud/api/user/session with
credentials: include and cache: no-store. Only a successful User/Admin response changes
the navbar to Dashboard, linking to https://app.meghvault.cloud/. No cookie is read by
JavaScript and no session/token value is written into HTML, URLs or browser storage.

The check runs in the background, times out after five seconds, and retains a usable
guest link when the API is unavailable. Returning to the visible tab or restoring the
page from the browser back-forward cache rechecks the session. There is no polling
or automatic navigation. Hero/footer Get started links point to the actual app auth page.

## Production API prerequisite

On EC2, edit /home/ubuntu/MeghVault/server/.env. Keep CLIENT_URL as
https://app.meghvault.cloud and update this exact line:

CORS_ORIGINS=https://app.meghvault.cloud,https://meghvault.cloud

Retain any other intentional trusted origins already present. Never use a wildcard
for credentialed CORS. Then restart the API:

pm2 restart meghvault-api --update-env

Do not copy a local environment file over the server's filled production file.
The existing backend supports this environment configuration; no backend rebuild is
required. The operator applied this CORS setting and restarted the API on 2026-12-04. Public header checks confirmed both exact production origins are allowed with credentials, and an untrusted origin receives no CORS allowance. The signed-in navbar check still requires the landing page to be published on the root domain.

The landing response CSP must permit connect-src https://api.meghvault.cloud.
The API must continue bypassing Cloudflare cache. Keep session cookies HttpOnly and
Secure; no parent-domain cookie is needed. The root landing and API are same-site HTTPS.

## Local checks

node --test tests/auth-cta.test.cjs
node --check scripts/modules/auth-cta.js

A localhost preview is cross-site to the production API and is not in its production
CORS allowlist, so it normally retains Get started. Do not broaden the production
allowlist just to simulate a logged-in browser locally.

## Deployment smoke check

After publishing the landing page and updating API CORS:
- Signed-out/private window: Get started opens app auth.
- Signed-in browser: navbar changes to Dashboard and opens the app home.
- Sign out in the app, then return to the landing tab: Get started returns.
- API unavailable: the landing and its Get started link remain functional.

## Production hardening

Legal links point to the app legal pages. The landing now supplies canonical/Open Graph/Twitter metadata and a restrictive meta CSP. Theme initialization is an early same-origin external script; no inline script or unsafe-eval is required. Inline style changes remain permitted for GSAP and the interactive storage/progress indicators.

Reduced-motion users get native instant section scrolling and an immediately completed import simulation. GSAP entrance/parallax/pointer contexts and smooth scrolling are reverted when the preference changes to reduce. Static layout and navigation remain available.

Run: node --test tests/*.test.cjs

Desktop/mobile preview, light/dark theme switching, mobile menu, anchor focus and simulated import completion were checked under the CSP. Reduced-motion startup/preference handling has regression coverage; an OS-level assistive technology audit and live social-card rendering have not been performed.

Motion preference: the footer Enable motion / Reduce motion control saves a per-site choice under meghvault-motion. Without a choice the OS preference is honored. Enable motion explicitly restores the original GSAP entrances, hover interactions, parallax, smooth scrolling and demo animation, even if the OS reports reduced motion. The choice persists on reload.
