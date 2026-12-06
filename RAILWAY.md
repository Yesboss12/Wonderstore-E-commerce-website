# Railway Deployment

This project is prepared for a public deployment where email verification works from any mobile or laptop on any network.

## Architecture
- Frontend: Railway Static Hosting for the React/Vite app
- Backend: Railway service for the Express API

## Frontend Service
Project path:
- `client`

Set this environment variable on the frontend service:
- `VITE_API_URL=https://your-backend-domain.up.railway.app/api`

Railway can deploy the React app as a static site from the client project.
Generate a public domain in Railway Networking after deploy.

## Backend Service
Project path:
- `server`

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
5. Generate public domains for both services.
6. Add the backend public URL to frontend `VITE_API_URL`.
7. Add the frontend public URL to backend `CLIENT_URL` and `ALLOWED_ORIGINS`.
8. Redeploy both services.

## Result
Verification emails will point to the public frontend domain, and the frontend will verify through the public backend domain. That makes email verification work from any device on any network.
