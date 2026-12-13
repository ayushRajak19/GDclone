# Cloudinary PDF storage

MongoDB continues to hold folder and PDF metadata. Cloudinary stores new PDF bytes when `STORAGE_PROVIDER=cloudinary`. The Express API streams preview and download responses, so the client routes do not change. Existing local or Firebase records keep their original provider.

## Setup

1. Create a Cloudinary product environment and obtain its API key and secret from **Settings → API Keys**. The API environment variable shown in the console is a template; replace its placeholders with the real values. Keep the secret in `server/.env`, which is ignored by Git.
2. In **Settings → Security**, enable **Allow delivery of PDF and ZIP files**. Free accounts block PDF delivery by default.
3. Add these lines to `server/.env`:

```dotenv
STORAGE_PROVIDER=cloudinary
CLOUDINARY_URL=cloudinary://API_KEY:API_SECRET@CLOUD_NAME
```

The backend uploads PDFs as `raw` resources using generated UUID public IDs ending in `.pdf`. It downloads bytes through Cloudinary's HTTPS delivery URL and streams them to the browser. The user's original filename remains in MongoDB and in download headers. The API secret stays on the server.

The upload limit is 10 MB to match the current Free plan's raw file limit. Check your product environment limits if your plan changes. Old local PDFs remain local and still require their original `UPLOAD_DIR`; switching the provider does not migrate them.
