# Frontend deployment

The frontend is published to [GitHub Pages](https://yesboss12.github.io/Wonderstore-E-commerce-website/) by `.github/workflows/deploy-pages.yml` whenever changes are pushed to `main`.

To connect the live frontend to a deployed backend, set the repository Actions variable `VITE_API_URL` to `https://wonderstore-e-commerce-website-production.up.railway.app/api`, then rerun the `Deploy frontend to GitHub Pages` workflow. Do not put private credentials in `VITE_` variables because Vite embeds them in browser code.

The Railway service must have its root directory set to `/server` and the backend variables configured before the API can respond. Keep backend secrets only in Railway's Variables page.

For local development, copy `.env.example` to `.env.local`, set `VITE_API_URL`, then run `npm ci` and `npm run dev` from this folder.
