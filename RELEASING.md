# Deploying PDFBurrow

Cloudflare Workers Builds watches `chiItepin/pdfburrow` on `main`. Merging a PR
publishes automatically. No tag, GitHub deployment secret or manual approval is
needed. Keep preview builds off and the build root at `/`.

In **Workers & Pages → pdfburrow → Settings → Builds**, use `NODE_VERSION=22.22.0`
and `SKIP_DEPENDENCY_INSTALL=true` so Rush owns installation.

- Build: `npm run setup && PDFBURROW_BASE_PATH=/ PDFBURROW_SITE_ORIGIN=https://pdfburrow.com npm run check`
- Deploy: `npx wrangler deploy --name pdfburrow --assets ./apps/web/dist --compatibility-date 2026-09-01`

[wrangler.json](wrangler.json) defines a static-assets Worker and both custom
domains. Cloudflare manages DNS and TLS. The zone's **Redirect www to pdfburrow.com**
rule sends `www` to the HTTPS apex with a 301, preserving paths and queries.
The build includes `_redirects` to preserve old disclosure links.

Match the production deployment to the merged SHA in Cloudflare. Check
[the sitemap](https://pdfburrow.com/sitemap.xml), a direct [tool URL](https://pdfburrow.com/merge/)
and its assets. Retry transient failures on the current revision; merge a fix
or revert on `main` to roll back. Historical GitHub Pages tags do not deploy.

Keep the [experimental disclosures](https://github.com/chiItepin/pdfburrow/issues/10#issuecomment-5922030105),
provisional limits, MIT license and distributed notices. Device coverage,
resource calibration and contributor rights remain unverified. Browser and
privacy suites are [development diagnostics](https://github.com/chiItepin/pdfburrow/issues/10#issuecomment-5922387628),
not publication gates.
