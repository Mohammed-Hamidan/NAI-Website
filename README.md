# NAI-Website

Arabic RTL demonstration of the National Institute of Administration website. React, TypeScript and Vite with locally bundled Cairo fonts.

## Local use

Use Node.js 24 and npm. Run `npm ci`, then `npm run dev`. The default address is http://localhost:5173/. Open `/#/admin` for the simulated staff workspace.

Use fictional data only. Records and content edits are stored in the current tab's sessionStorage. There is no shared database, server authentication or public certificate registry. The reset control is in the footer.

## Checks

Run `npm run lint` and `npm run build`. The latter generates `dist/` and a standalone local file named `NIA-Demo.html`. With Chrome installed and the dev server running on port 5173, run `npm test`, `npm run test:office` and `npm run test:responsive`.

## Private Cloudflare deployment

Use Workers Builds with repository root, branch `main`, Worker name `nai-website`, build command `npm run build:cloudflare` and deploy command `npx wrangler deploy`. Only the assets in `dist/` are included. Hash routes work without a server-side router.

The Wrangler configuration disables workers.dev and version URLs. Leave non-production branch builds disabled. After deploying, apply Cloudflare Access for all traffic on the Worker, allow only approved testers, then connect the custom hostname in Settings > Domains & Routes. Check in a signed-out browser that the application requires sign-in. The application itself does not enforce user identities.
