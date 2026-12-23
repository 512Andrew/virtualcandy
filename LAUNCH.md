# Virtual Candy Studio — release guide

The public studio is https://www.virtualcandy.com/. It is a static Next.js export, not the earlier Candyverse storefront prototype. Retain the historical branches for reference.

## Build and verify

```sh
npm ci
SITE_INDEXABLE=true npm run build
node scripts/verify-export.mjs --production
node scripts/test-inquiry.cjs
```

For a preview, omit SITE_INDEXABLE or set it to false and run `node scripts/verify-export.mjs` without the production flag. Production must remain indexable, while branch and deploy previews are noindex.

In constrained local runners only, `VC_BUILD_COMPAT=true SITE_INDEXABLE=true npm run build -- --webpack` uses Next's webpack and TypeScript compiler compatibility mode; type checking remains enabled.

## Hosting

Netlify is configured in netlify.toml to publish the `out/` static output. Production indexing is enabled by its production context; preview contexts remain non-indexable. Keep the existing form registration skeleton (`public/__forms.html`) and security headers. The visible contact form posts to the registered endpoint and also offers a local brief-download fallback. Browser validation is not a server-side anti-spam or request validation guarantee. Do not send a live test inquiry without authorization.

## Release checklist

- Build and no-send inquiry regression tests pass.
- Verify mobile and desktop, image decoding, motion pause and reduced-motion modes, theme and estimator.
- Verify canonical/Open Graph URL, robots, sitemap, privacy, terms and accessibility.
- Preserve the standalone `/70-rainey/` archive.
- Keep the current published deploy available for rollback before any production change. The linked production branch is main; a merge may trigger a production build.

December 2026: the reviewed public Studio features the animated Tesla-brain background, Twiztid DreamZ and four non-real-estate client examples; real-estate work belongs to Realty Link Digital Services. This reconciliation brings the previously manually published source and its prior Studio history into the repository review path. No production deployment is performed by the reconciliation branch itself.
