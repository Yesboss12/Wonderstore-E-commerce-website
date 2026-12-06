# Frontend deployment

The frontend is published to [GitHub Pages](https://yesboss12.github.io/Wonderstore-E-commerce-website/) by `.github/workflows/deploy-pages.yml` whenever changes are pushed to `main`.

To connect the live frontend to a deployed backend, add the repository Actions variable `VITE_API_URL` with the backend API URL, including `/api` (for example, `https://your-backend.example/api`). Then rerun the `Deploy frontend to GitHub Pages` workflow. Do not put private credentials in `VITE_` variables because Vite embeds them in browser code.

For local development, copy `.env.example` to `.env.local`, set `VITE_API_URL`, then run `npm ci` and `npm run dev` from this folder.
