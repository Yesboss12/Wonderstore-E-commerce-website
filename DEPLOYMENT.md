# Deployment Setup

To make email verification work from any mobile or laptop on any network, deploy both apps to public URLs.

## Backend env
Use `server/.env.example` as your template.
Important values:
- `CLIENT_URL=https://your-frontend-domain.com`
- `ALLOWED_ORIGINS=https://your-frontend-domain.com`

## Frontend env
Use `client/.env.example` as your template.
Important value:
- `VITE_API_URL=https://your-backend-domain.com/api`

## Required result
- frontend is hosted on a public HTTPS URL
- backend is hosted on a public HTTPS URL
- verification emails point to the public frontend URL
- frontend calls the public backend URL

## Example flow
1. User registers
2. Backend sends `https://your-frontend-domain.com/verify-email/<token>`
3. User opens the link from any device
4. Frontend verifies through `https://your-backend-domain.com/api/auth/verify-email/<token>`
5. User logs in normally
