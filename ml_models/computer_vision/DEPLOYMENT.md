# Camera demo deployment

The camera is opened by the visitor's browser. Vercel hosts the static page; a Django service runs Haar detection with OpenCV. The page sends a reduced JPEG frame about twice per second. The API processes frames in memory and does not save them.

## Deploy the Django API to Railway

1. Create a Railway service from this repository and set its Root Directory to `ml_models/computer_vision/backend`.
2. Railway installs `requirements.txt` and uses `railway.json` to start Gunicorn and check `/healthz`.
3. Generate a public domain for the service.
4. Set these variables in the Railway service:
   - `DJANGO_SECRET_KEY`: a new random secret; do not commit it.
   - `ALLOWED_HOSTS`: the Railway host only, without `https://`.
   - `CAMERA_ALLOWED_ORIGINS`: the exact Vercel origin, for example `https://my-camera.vercel.app`, without a trailing slash.
   - `DJANGO_DEBUG`: `false`.
5. Confirm `https://<railway-domain>/healthz` returns `{"status":"ok"}`.

The API endpoint is `POST https://<railway-domain>/api/detect`. It expects a multipart form field named `frame`. Requests over 1 MB or 1280x720 pixels are rejected.

## Deploy the page to Vercel

1. Import the same repository as a Vercel project.
2. Set Root Directory to `ml_models/computer_vision/webapp`.
3. Set the project environment variable `CAMERA_API_URL` to `https://<railway-domain>` without a trailing slash.
4. The included `vercel.json` sets the build command to `npm run build` and the output directory to `dist`.
5. Deploy or redeploy. The generated `dist/config.js` contains the API URL used by the page.

If the Vercel production domain changes, update `CAMERA_ALLOWED_ORIGINS` in Railway to that exact origin and redeploy the API. Preview deployment domains must also be listed explicitly if they need camera access.

## Local test on Windows

Start the API in one PowerShell terminal:

```powershell
cd ml_models/computer_vision/backend
python -m pip install -r requirements.txt
$env:CAMERA_ALLOWED_ORIGINS = 'http://127.0.0.1:8767,http://localhost:8767'
python manage.py runserver 127.0.0.1:8005
```

Build and serve the page in a second terminal:

```powershell
cd ml_models/computer_vision/webapp
$env:CAMERA_API_URL = 'http://127.0.0.1:8005'
npm run build
cd dist
python -m http.server 8767
```

Open `http://127.0.0.1:8767`. Localhost is treated as a secure browser context for camera permission. Click **Iniciar cámara** and grant permission.