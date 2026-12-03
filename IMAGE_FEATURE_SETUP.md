# BizConnect product image feature

## What changed

- Added `imageUrl` and `imagePublicId` to the product entity and API response.
- Added authenticated wholesaler-only image upload and image removal endpoints.
- Added Cloudinary-backed image storage (no image files are written to Render's ephemeral filesystem).
- Added JPG, PNG and WebP validation with a 5 MB upload limit.
- Added image selection and preview to the wholesaler Add/Edit Product modal.
- Added product images to retailer catalogue cards and product details, with the existing icon retained as a fallback.
- Made the frontend API base URL configurable through `VITE_API_BASE_URL`.
- Made backend CORS configurable through `APP_FRONTEND_ORIGIN`.
- Moved database and JWT secrets out of `application.properties` and into environment variables.

## Cloudinary setup

1. Create a Cloudinary account and open the Cloudinary Console.
2. Copy the Cloud Name, API Key and API Secret.
3. In Render, open the BizConnect backend service → Environment.
4. Add these environment variables:

| Key | Value |
| --- | --- |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary Cloud Name |
| `CLOUDINARY_API_KEY` | Cloudinary API Key |
| `CLOUDINARY_API_SECRET` | Cloudinary API Secret |

Do not put the API Secret in the frontend, GitHub, or Vercel.

## Render environment

Keep the database and JWT variables you already configured. Confirm these values exist:

| Key | Value |
| --- | --- |
| `SPRING_DATASOURCE_URL` | Your existing TiDB JDBC URL |
| `SPRING_DATASOURCE_USERNAME` | Your TiDB username |
| `SPRING_DATASOURCE_PASSWORD` | Your TiDB password |
| `JWT_SECRET` | Your existing random secret (at least 32 characters) |
| `APP_FRONTEND_ORIGIN` | `https://frontend-rddq.vercel.app` (use your actual Vercel production origin) |
| `CLOUDINARY_CLOUD_NAME` | From Cloudinary |
| `CLOUDINARY_API_KEY` | From Cloudinary |
| `CLOUDINARY_API_SECRET` | From Cloudinary |

Save the environment changes and deploy the backend. Hibernate `ddl-auto=update` will add the two new nullable columns to the existing `products` table on startup; existing products remain valid without images.

## Vercel environment

Open the frontend project → Settings → Environment Variables. Set:

| Key | Value |
| --- | --- |
| `VITE_API_BASE_URL` | `https://YOUR-RENDER-SERVICE.onrender.com/api` |

Use the real Render service URL, not the placeholder. Save and redeploy the frontend.

## Local development

In `frontend/.env.local`:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

In the backend environment, provide your local database values, a random `JWT_SECRET` of at least 32 characters, and Cloudinary credentials if testing uploads.

## Image API

- `POST /api/products/{id}/image` — multipart form field `file`; authenticated WHOLESALER who owns the product.
- `DELETE /api/products/{id}/image` — authenticated WHOLESALER who owns the product.
- `GET /api/products` and `GET /api/products/{id}` — now include `imageUrl`.

Allowed image types: `image/jpeg`, `image/png`, `image/webp`. Maximum file size: 5 MB.

## Important security note

The source archive that was uploaded contained database and JWT credentials in the old `application.properties`. They have been replaced with environment-variable placeholders in this version. If those old credentials were ever pushed to GitHub or used in a deployed environment, rotate the database password and JWT secret, then update Render's environment variables. Never commit real secrets.
