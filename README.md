# NoDak Solutions

Next.js App Router website for an independent software firm in Fargo. The six marketing routes, sitemap, robots file and six Open Graph cards are generated during the build. The project inquiry endpoint runs on the server.

## Local review

Use Node 24 and npm. To review the compiled app with email confined to an in-memory SMTP sink, use the following commands. The local server needs OpenSSL with support for the -addext flag. It only listens on 127.0.0.1.

```sh
npm ci
npm run build
npm run review
```

Open http://127.0.0.1:3433/ and use fictional details for tests. Stop the server with Ctrl+C before running browser tests. The review command overrides mail settings. For development with live reloading use `npm run dev`. Regular dev and production servers use the supplied environment and can send real email if configured.

## Checks

```sh
npx playwright install chromium webkit
TEST_WEBKIT=1 npm run check
```

The check runs lint, a production build with TypeScript checks, HTTP and SMTP integration tests, and browser tests. To run the Chromium checks alone, omit TEST_WEBKIT. Set TEST_CHROMIUM_PATH if using an existing Chromium executable. Use a clean checkout with no live credentials. Optional CAPTURE_DIR stores full-page browser test images locally. The test servers use only loopback and the SMTP sink discards all messages on exit.

## Project inquiries

POST /api/inquiry expects a same-origin JSON request. Set the following server-only variables in the intended deployment environment. Keep real values out of source control and client-side code.

| Variable | Use |
| --- | --- |
| SMTP_HOST | Outgoing server confirmed with the existing mail provider |
| SMTP_PORT | 465 with implicit TLS or the provider’s STARTTLS submission port, usually 587 |
| SMTP_USER | Authorized sending account |
| SMTP_PASS | SMTP credential for that account |
| SMTP_FROM | Verified sender address without a display name |

The Spacemail configuration uses `mail.spacemail.com` on port `465` with implicit TLS. Use the full authenticated sending address for SMTP_USER and SMTP_FROM. Store SMTP_PASS as a sensitive server setting. Keep real credentials out of preview branches with untrusted code. For a controlled test, use a protected preview restricted to the reviewed branch. Verify the test in the recipient inbox and check the address selected by Reply. The optional SMTP_SECURE setting is only needed for implicit TLS on a nonstandard port.

The recipient is fixed to wyatt@nodaksolutions.com. The visitor address goes in Reply-To. A successful response requires SMTP acceptance. Rejected or unconfirmed delivery leaves the draft in the form. The endpoint validates input, limits the streamed request size, checks the origin, rejects a populated honeypot, and limits repeated submissions per warm server process. Use hosting-level rate controls for enforcement across instances if needed. The form does not store inquiry details in a database or send them to analytics.

## Web analytics

Enable standard Web Analytics in the existing Vercel project before deploying the release. The client loads only for a Vercel production build on the canonical www origin. It tracks page views for the six public routes. The filter drops custom events, URL fragments and query parameters except the single shared campaign tag `utm_source=outreach`. Use `https://www.nodaksolutions.com/?utm_source=outreach` when sharing a campaign link. Keep personal identifiers out of links. Verify the first page view and the outreach source in the dashboard after launch.

## Routes and content

- Keep www.nodaksolutions.com as the canonical host. The homepage preserves #home, #services, #about and #contact and adds #work and #process.
- Update project descriptions and image references in constants/projects.ts. Keep the original screenshot files available for the enlarge dialog. The normal page uses responsive images.
- Use constants/services.ts for service names, links and summaries, and app/services/guides.ts for the full content. The automation example is illustrative and uses local sample data.
- Keep lib/metadata.ts in sync with these routes. It drives page metadata, sharing cards and the sitemap. Development and Vercel preview builds are marked noindex.
- Fonts, licenses and images are local. The shared header and footer use `public/nodak-solutions-logo.svg`. It pairs the vector bison from `public/icon.svg` (horn 09, no eye) with outlined Saira lettering at 700 for NODAK and 650 for SOLUTIONS. Keep the prior WebP URL available. Link previews use the same wordmark rendered on navy in `app/share/wordmark.png`.
- The standalone bison in `public/icon.svg` is the source for the 96px search icon, multi-size ICO, 180px Apple touch icon and Android icons. Keep the Apple and maskable backgrounds opaque. The maskable version has extra space for circular crops. The Safari pinned tab uses the single-color silhouette. Keep icon URLs stable in `app/layout.tsx` and `app/manifest.webmanifest`. The homepage uses the 512px bison as the organization logo.
- Display headings use Saira 550. Body and button copy use DM Sans, and small section labels use DM Mono. The Latin WOFF2 is from `@fontsource-variable/saira` 5.3.1. Link previews use a static WOFF instance of the same font at 550.
