# HTML to PDF Service

A Node.js service that converts HTML to PDF using Puppeteer (Headless Chrome).

## Features

- ✅ High-quality PDF generation using real browser rendering
- ✅ Supports external images and complex CSS
- ✅ A4 page format with proper dimensions
- ✅ Optimized for deployment on Render.com
- ✅ CORS enabled for cross-origin requests

## Local Development

```bash
npm install
npm start
```

The service will be available at `http://localhost:3000`

## API Endpoints

### Health Check
```
GET /
```

### Generate PDF
```
POST /generate
Content-Type: application/json

{
  "html": "<html>...</html>"
}
```

Returns PDF binary data with `application/pdf` content type.

## Deployment on Render

1. Push this code to a GitHub repository
2. Create a new Web Service on Render.com
3. Connect your GitHub repository
4. Use these settings:
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`

## Usage with Supabase Edge Functions

```javascript
async function generatePdfFromHtml(html) {
  const response = await fetch("https://your-service.onrender.com/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ html }),
  });

  if (!response.ok) throw new Error("Failed to generate PDF");

  const pdfArrayBuffer = await response.arrayBuffer();
  return new Uint8Array(pdfArrayBuffer);
}
```