# Railway Deployment

This project is prepared for a public deployment where email verification works from any mobile or laptop on any network.

## Architecture
- Frontend: GitHub Pages at `https://yesboss12.github.io/Wonderstore-E-commerce-website/`
- Backend: Railway service for the Express API

## Frontend
The frontend is automatically built and published to GitHub Pages by `.github/workflows/deploy-pages.yml`.
Set the repository Actions variable `VITE_API_URL` to the public backend URL ending in `/api`, then rerun the frontend workflow.

## Backend Service
Project path:
- `server`

The service uses `server/railway.json` for its start command and `/api/health` health check. Set the Railway service root directory to `/server`.

Required environment variables:
- `MONGODB_URL`
- `JWT_SECRET`
- `PORT=5000`
- `EXPIREIN=1d`
- `CLOUD_NAME`
- `API_KEY`
- `API_SECRET`
- `APP_PASSWORD`
- `EMAIL`
- `CLIENT_URL=https://your-frontend-domain.up.railway.app`
- `ALLOWED_ORIGINS=https://your-frontend-domain.up.railway.app`

The backend is ready with:
- `start` script
- runtime `PORT` support
- CORS origin control
- `/api/health` endpoint

## Railway Steps
1. Push backend and frontend code to GitHub.
2. Create a Railway project.
3. Add one service for the backend from the `server` directory/repo.
4. Add one static site service for the frontend from the `client` directory/repo.
5. Generate a public domain for the backend service.
6. Add the backend public URL to the GitHub Actions variable `VITE_API_URL` (include `/api`) and rerun the frontend workflow.
7. Set backend `CLIENT_URL` and `ALLOWED_ORIGINS` to `https://yesboss12.github.io/Wonderstore-E-commerce-website`.
8. Redeploy the backend after setting its environment variables.

Do not commit real credentials or send them in chat. Enter secrets directly in Railway's Variables page. At minimum, the backend needs `MONGODB_URL` and a strong `JWT_SECRET`. Email, Cloudinary, and Paystack credentials are needed for their respective features.

## Result
Verification emails will point to the public frontend domain, and the frontend will verify through the public backend domain. That makes email verification work from any device on any network.
