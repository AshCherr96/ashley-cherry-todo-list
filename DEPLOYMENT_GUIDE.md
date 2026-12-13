# Frontend Deployment Guide

## 🎉 Live Deployment

✨ **This application is now live!**

👉 **[View the Live App on Render](https://ashley-cherry-todo-list.onrender.com)**

The application is currently deployed on Render and accessible to the public. See [Option 5: Render (Current) ⭐ LIVE](#option-5-render-current-live) below for details.

## Overview

Your React + Vite frontend is now ready for production deployment. This guide covers the process and all deployment options.

## Project Information

- **Project Name**: ashley-cherry-todo-list
- **Framework**: React 19 + Vite
- **Backend URL**: https://ashbcherr-node-homework.onrender.com
- **Build Output**: `dist/` directory
- **API Integration**: Configured via `VITE_API_URL` environment variable

## ✅ Pre-Deployment Checklist

Before deploying, ensure:

- [x] Frontend code is committed to GitHub
- [x] Environment variables configured (.env.production)
- [x] API configuration utility created (`src/utils/apiConfig.js`)
- [x] All fetch calls updated to use `getApiUrl()`
- [x] Build tested locally: `npm run build`
- [x] Backend is running and accessible
- [x] CORS is properly configured on backend

## 🏗️ Build Process

### Local Build Test

```bash
cd /Users/ashleycherry/ashley-cherry-todo-list
npm run build
npm run preview
```

This creates a production build in the `dist/` folder and serves it locally.

### Environment Files

The app uses environment variables to configure the API URL:

**Development (.env)**:
```
VITE_API_URL=
VITE_RECAPTCHA_SITE_KEY=your_recaptcha_site_key_here
```
- During dev, the Vite proxy forwards `/api` calls to the backend
- `VITE_API_URL` can be empty (uses relative paths)

**Production (.env.production)**:
```
VITE_API_URL=https://ashbcherr-node-homework.onrender.com
VITE_RECAPTCHA_SITE_KEY=your_recaptcha_site_key_here
```
- In production, all API calls use the absolute URL
- The Vite proxy is not available in production builds

## 🚀 Deployment Options

### Option 1: Vercel (Recommended) ⭐

**Why Vercel?**
- Zero-configuration Vite support
- Automatic deployments from GitHub
- Preview URLs for every PR
- Global CDN
- Free tier is generous
- Perfect for React/Vite apps

**Steps:**

1. **Go to https://vercel.com and sign up with GitHub**

2. **Click "Add New..." → "Project"**

3. **Select your repository**: `AshCherr96/ashley-cherry-todo-list`

4. **Configure the project**:
   - Framework Preset: `Vite`
   - Root Directory: `./` (default)
   - Build Command: `npm run build`
   - Output Directory: `dist`

5. **Add Environment Variables**:
   - In Vercel Dashboard → Settings → Environment Variables
   - Add: `VITE_API_URL` = `https://ashbcherr-node-homework.onrender.com`
   - Add: `VITE_RECAPTCHA_SITE_KEY` = your key

6. **Click "Deploy"**
   - Vercel builds and deploys automatically
   - Your app is live in ~1 minute!
   - You'll get a URL: `https://ashley-cherry-todo-list.vercel.app`

7. **Future deployments**:
   - Every push to `main` branch = automatic deployment
   - Every pull request = automatic preview URL
   - Zero configuration needed!

**Connect a custom domain:**
- In Vercel Dashboard → Settings → Domains
- Add your domain and follow the DNS instructions

---

### Option 2: Netlify

**Steps:**

1. **Go to https://netlify.com and sign up with GitHub**

2. **Click "Add new site" → "Import an existing project"**

3. **Select your GitHub repository**

4. **Configure build settings**:
   - Build Command: `npm run build`
   - Publish Directory: `dist`

5. **Add Environment Variables**:
   - In Netlify Dashboard → Site settings → Build & deploy → Environment
   - Add: `VITE_API_URL` = `https://ashbcherr-node-homework.onrender.com`
   - Add: `VITE_RECAPTCHA_SITE_KEY` = your key

6. **Deploy** - Netlify handles the rest!

---

### Option 3: GitHub Pages

**Steps:**

1. **Update vite.config.js** to add base path:
```javascript
export default defineConfig({
  base: '/ashley-cherry-todo-list/',  // Your repo name
  // ... rest of config
});
```

2. **Configure Router with basename** (required for routing to work):

The app automatically uses Vite's `base` path for routing. This is already configured in `src/main.jsx`:
```javascript
// src/main.jsx - Already configured to use Vite's BASE_URL
const basename = import.meta.env.BASE_URL;

<BrowserRouter basename={basename}>
  {/* Your app routes */}
</BrowserRouter>
```

**Why this matters**: Without the `basename`, routes won't match when the app is at `/ashley-cherry-todo-list/`. Visitors would see the 404 page even though files are deployed correctly.

3. **Create `.github/workflows/deploy.yml`**:
```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches:
      - main

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '22.12.0'
      - run: npm install
      - run: npm run build
      - uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

3. **Enable GitHub Pages**:
   - Go to your repository → Settings → Pages
   - Under "Build and deployment", set source to "Deploy from a branch"
   - Select the `gh-pages` branch and `/ (root)` folder
   - Click "Save"

4. **Push to main** - GitHub Actions automatically deploys!

---

### Option 4: Railway

**Steps:**

1. **Go to https://railway.app and sign up with GitHub**

2. **Create new project → GitHub repo**

3. **Select your repository**

4. **Railway auto-detects Vite and configures**:
   - Build Command: `npm run build`
   - Start Command: `npm run preview`

5. **Add Environment Variables**:
   - In Railway Dashboard → Variables
   - Add: `VITE_API_URL` = `https://ashbcherr-node-homework.onrender.com`
   - Add: `VITE_RECAPTCHA_SITE_KEY` = your key

6. **Deploy** - Railway handles everything!

7. **Connect your domain** in Railway Dashboard

---

### Option 5: Render (Current) ⭐ LIVE

**Status**: ✅ Currently deployed and running at https://ashley-cherry-todo-list.onrender.com

**Benefits**:
- Zero-downtime deployments
- Automatic redeploys on GitHub push
- Built-in SSL/TLS certificate
- Global CDN for fast content delivery
- Free tier available with pay-as-you-go for custom domains

**Setup Instructions**:

1. **Go to https://render.com and sign up with GitHub**

2. **Create a new Web Service**:
   - Connect your GitHub repository
   - Select `ashley-cherry-todo-list`

3. **Configure the Service**:
   - **Environment**: Node
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm run preview`
   - **Publish Directory**: `dist`

**Important**: The app is configured to listen on `0.0.0.0` (all interfaces) when running in preview mode, allowing Render to reach it from outside the container. This is set in `vite.config.js`:
```javascript
preview: {
  port: 3001,
  host: '0.0.0.0',
}
```

4. **Add Environment Variables**:
   - In Render Dashboard → Environment
   - Add: `VITE_API_URL` = `https://ashbcherr-node-homework.onrender.com`
   - Add: `VITE_RECAPTCHA_SITE_KEY` = your key

5. **Deploy**:
   - Click "Create Web Service"
   - Render automatically builds and deploys
   - Your app will be live at `https://ashley-cherry-todo-list.onrender.com`

6. **Future Deployments**:
   - Every push to `main` branch automatically redeploys
   - View deployment logs in Render Dashboard
   - Rollback to previous versions if needed

---

## 🌐 Backend Configuration

The live frontend uses the backend at `https://ashbcherr-node-homework.onrender.com`, which allows `https://ashley-cherry-todo-list.onrender.com` via CORS (`FRONTEND_ORIGIN`). The previous CTD DigitalOcean backend only allows `http://localhost:3001`, so browser requests to it from Render fail with "Failed to fetch".

Registration requires a reCAPTCHA v2 checkbox: set `VITE_RECAPTCHA_SITE_KEY` on the Render frontend, and make sure the backend has the matching `RECAPTCHA_SECRET`. Set `VITE_API_URL` on Render to the backend URL above and redeploy the frontend.

✅ API endpoints respond
✅ JWT authentication
✅ Security headers (Helmet)
✅ Rate limiting
✅ XSS protection

**Important**: The backend URL in production is:
```
https://ashbcherr-node-homework.onrender.com
```

Make sure this URL is set in your production environment variables on whatever platform you deploy to.

## 🧪 Testing After Deployment

After deploying, test these flows:

1. **Registration**
   - Go to `/register`
   - Create a new account
   - Verify redirect to `/todos`

2. **Login**
   - Go to `/`
   - Login with your account
   - Verify redirect to `/todos`

3. **Todo CRUD**
   - Create a new todo
   - Edit a todo
   - Complete/uncomplete a todo
   - Delete a todo

4. **Profile**
   - Go to `/profile`
   - Verify stats are displayed

5. **Logout**
   - Logout
   - Verify redirect to `/`

## 🔑 API Configuration Details

The app uses a smart API configuration system:

**File**: `src/utils/apiConfig.js`

```javascript
export function getApiUrl(endpoint) {
  const apiBaseUrl = import.meta.env.VITE_API_URL;
  
  if (apiBaseUrl) {
    return `${apiBaseUrl}${endpoint}`;  // Production: absolute URL
  }
  
  return endpoint;  // Development: relative path with Vite proxy
}
```

**Usage in components**:
```javascript
import { getApiUrl } from '../utils/apiConfig';

// Use it like this:
const response = await fetch(getApiUrl('/api/tasks'), options);
```

## 📊 Files Changed for Production

**Files Created**:
- `.env.production` - Production environment variables
- `src/utils/apiConfig.js` - Smart API URL configuration

**Files Modified**:
- `src/contexts/AuthContext.jsx` - Uses `getApiUrl()`
- `src/pages/TodosPage.jsx` - Uses `getApiUrl()`
- `src/pages/ProfilePage.jsx` - Uses `getApiUrl()`

## ⚠️ Common Issues & Solutions

### Issue: CORS errors in production
**Solution**: Make sure `VITE_API_URL` is set correctly and backend CORS allows your frontend domain.

### Issue: 404 errors for API calls
**Solution**: Verify `VITE_API_URL` is set in your deployment platform's environment variables.

### Issue: "Cannot GET /"
**Solution**: Make sure your deployment platform is serving `index.html` for all non-file routes (SPA routing).

### Issue: Blank page or errors
**Solution**: Check browser console for errors. Verify environment variables are set.

## 🔗 Useful Resources

- **Vite Documentation**: https://vitejs.dev/
- **Vercel Documentation**: https://vercel.com/docs
- **React Router**: https://reactrouter.com/
- **Environment Variables in Vite**: https://vitejs.dev/guide/env-and-mode.html

## 📝 Next Steps

1. **Choose a deployment platform** (Vercel recommended)
2. **Follow the platform-specific steps** above
3. **Set environment variables** on the platform
4. **Deploy** and test all features
5. **Monitor** for any errors (check platform dashboards)
6. **Share your app URL** with others!

## 🎉 You're Ready!

Your frontend is production-ready. All API calls are properly configured for the DigitalOcean backend.

**Questions?** Check the deployment platform's documentation or the resources above.

---

**Happy deploying! 🚀**
