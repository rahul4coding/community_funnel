# Rahul Bhatija Community Funnel

Production-ready lead funnel for a trading coach with:

- a mobile-first landing page
- form validation and conversion-focused UX
- Node.js + Express API
- MongoDB storage with duplicate phone protection
- WhatsApp redirect after successful registration

## Project Structure

```text
/frontend
  index.html
  styles.css
  config.js
  app.js

/backend
  package.json
  .env.example
  server.js
  models/User.js
  routes/userRoutes.js
  controllers/userController.js
```

## 1. Install Dependencies

Backend:

```bash
cd backend
npm install
```

The frontend is static, so it does not need a package install.

## 2. Setup MongoDB

Use either:

- MongoDB Atlas
- local MongoDB instance

Example local connection string:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/rahul-community
```

## 3. Configure Environment Variables

Copy the example file:

```bash
cd backend
copy .env.example .env
```

Update the values in `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/rahul-community
FRONTEND_ORIGIN=http://127.0.0.1:5500
WHATSAPP_GROUP_LINK=https://chat.whatsapp.com/replace-with-your-community-link
WHATSAPP_NUMBER=919907762732
WHATSAPP_DEFAULT_TEXT=Hi Rahul, I just joined your trading community.
RATE_LIMIT_MAX=20
SERVE_FRONTEND=false
```

## 4. Run the Backend

Development:

```bash
cd backend
npm run dev
```

Production:

```bash
cd backend
npm start
```

The API will be available at:

```text
http://localhost:5000/api/submit
```

Health check:

```text
http://localhost:5000/api/health
```

## 5. Connect the Frontend API

Open `frontend/config.js`.

For local development:

```js
window.APP_CONFIG = {
  API_BASE_URL: "http://localhost:5000",
};
```

If the frontend is served from the same domain as the backend, you can keep it empty:

```js
window.APP_CONFIG = {
  API_BASE_URL: "",
};
```

## 6. Run the Frontend

Open `frontend/index.html` with a static server.

Examples:

Using VS Code Live Server:

- right-click `frontend/index.html`
- choose `Open with Live Server`

Or any static file host.

## API Contract

### `POST /api/submit`

Request body:

```json
{
  "name": "Aman Verma",
  "phone": "9876543210",
  "email": "aman@example.com",
  "experience": "Intermediate"
}
```

Success response:

```json
{
  "success": true,
  "message": "User registered successfully",
  "whatsappRedirect": "https://wa.me/919907762732?text=Hi%20Rahul%2C%20I%20just%20joined%20your%20trading%20community."
}
```

## Deployment Guide

### Recommended Hostinger setup

For this project structure, the simplest Hostinger deployment is:

- frontend on regular Hostinger web hosting as static files
- backend on Hostinger Node.js Web App hosting

This keeps the landing page fast and keeps the Express API isolated.

### Frontend -> Hostinger web hosting

1. Compress the contents of the `frontend` folder into a `.zip`.
2. In hPanel, go to `Websites -> Dashboard -> File Manager`.
3. Open the website's `public_html` folder.
4. Upload the ZIP file and extract it.
5. Make sure `index.html`, `styles.css`, `config.js`, and `app.js` end up directly inside `public_html`.
6. Edit `frontend/config.js` before upload so it points to your backend domain:

```js
window.APP_CONFIG = {
  API_BASE_URL: "https://api.yourdomain.com",
};
```

7. Point your frontend domain or subdomain to that Hostinger website in hPanel.
8. Enable SSL from the domain dashboard if it is not already active.

### Backend -> Hostinger Node.js Web App

Hostinger currently supports Node.js web applications on Business and Cloud hosting plans.

1. Compress the contents of the `backend` folder into a `.zip`.
2. In hPanel, go to `Websites -> Add Website`.
3. Choose `Node.js Apps`.
4. Choose ZIP upload or GitHub import.
5. Upload the backend ZIP file.
6. When prompted for build settings, use:

```text
Build command: npm install
Start command: npm start
Entry file: server.js
```

7. Select a supported Node.js version. If detection does not choose one for you, use `20.x`.
8. Add these environment variables in the deployment settings:

- `PORT=5000`
- `MONGODB_URI=your_mongodb_connection_string`
- `FRONTEND_ORIGIN=https://yourfrontenddomain.com`
- `WHATSAPP_GROUP_LINK=https://chat.whatsapp.com/your-real-community-link`
- `WHATSAPP_NUMBER=919907762732`
- `WHATSAPP_DEFAULT_TEXT=Hi Rahul, I just joined your trading community.`
- `RATE_LIMIT_MAX=20`
- `SERVE_FRONTEND=false`

9. Deploy the app.
10. After deployment, test:

- `https://your-backend-domain.com/api/health`
- `https://your-backend-domain.com/api/submit`

### Hostinger domain setup

Suggested domain pattern:

- frontend: `https://community.yourdomain.com`
- backend: `https://api.yourdomain.com`

Set:

- `FRONTEND_ORIGIN=https://community.yourdomain.com`
- `frontend/config.js -> API_BASE_URL=https://api.yourdomain.com`

### Redeploying on Hostinger

- If you deployed the backend with GitHub, Hostinger can pull the latest branch on redeploy.
- If you deployed with ZIP, you must upload a new ZIP each time.

### Optional single-app Hostinger deployment

If you want one Node.js deployment instead of separate frontend and backend hosting:

1. Set `SERVE_FRONTEND=true` in the backend environment.
2. Copy the frontend files into a directory the Express server can serve.
3. Deploy the combined project as one Node.js app on Hostinger.

That approach works, but the current repo is optimized for separate frontend and backend deployment.

## Notes

- Duplicate phone numbers return success and still redirect to WhatsApp, which keeps the funnel friction low.
- If `WHATSAPP_GROUP_LINK` is set, users are redirected straight to the WhatsApp community invite link after successful submission.
- If `WHATSAPP_GROUP_LINK` is not set yet, the backend falls back to the direct `wa.me` chat link.
- Inputs are trimmed and sanitized before writing to MongoDB.
- Rate limiting is applied to the submit route.
- The frontend includes loading, success, and error states plus a sticky mobile CTA.
