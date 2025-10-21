import express from "express";
import puppeteer from "puppeteer";
import cors from "cors";

const app = express();

// Enable CORS for all routes
app.use(cors());

// Increase payload limit for large HTML content
app.use(express.json({ limit: "10mb" }));

// Health check endpoint
app.get("/", (req, res) => {
  res.json({ 
    status: "OK", 
    service: "HTML to PDF Generator",
    timestamp: new Date().toISOString()
  });
});

// PDF generation endpoint
app.post("/generate", async (req, res) => {
  console.log("Received PDF generation request");
  
  try {
    const { html } = req.body;
    
    if (!html) {
      console.error("Missing HTML in request body");
      return res.status(400).json({ error: "Missing HTML content" });
    }

    console.log("HTML content length:", html.length);
    console.log("Launching Puppeteer browser...");

    // Launch Puppeteer with optimized settings for Render
    const browser = await puppeteer.launch({
      headless: true,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-accelerated-2d-canvas",
        "--no-first-run",
        "--no-zygote",
        "--single-process",
        "--disable-gpu",
        "--disable-web-security",
        "--disable-features=VizDisplayCompositor"
      ],
      timeout: 60000
    });

    console.log("Browser launched successfully");

    try {
      const page = await browser.newPage();
      
      // Set viewport to A4 dimensions for consistent rendering
      await page.setViewport({
        width: 794,  // 210mm at 96 DPI
        height: 1123, // 297mm at 96 DPI
        deviceScaleFactor: 2 // Higher resolution for better quality
      });

      console.log("Setting HTML content...");
      await page.setContent(html, { 
        waitUntil: ["networkidle0", "domcontentloaded"],
        timeout: 30000 
      });

      console.log("Waiting for images to load...");
      // Wait for all images to load
      await page.evaluate(() => {
        return Promise.all(
          Array.from(document.images, img => {
            if (img.complete) return Promise.resolve();
            return new Promise((resolve, reject) => {
              img.addEventListener('load', resolve);
              img.addEventListener('error', reject);
              // Set a timeout to avoid hanging on broken images
              setTimeout(resolve, 5000);
            });
          })
        );
      });

      console.log("Generating PDF...");
      const pdfBuffer = await page.pdf({
        format: "A4",
        printBackground: true,
        margin: {
          top: '0mm',
          right: '0mm',
          bottom: '0mm',
          left: '0mm'
        },
        preferCSSPageSize: true,
        timeout: 30000
      });

      console.log("PDF generated successfully, size:", pdfBuffer.length, "bytes");
      await page.close();

      // Set appropriate headers
      res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": "attachment; filename=certificate.pdf",
        "Content-Length": pdfBuffer.length
      });

      res.send(pdfBuffer);

    } finally {
      await browser.close();
      console.log("Browser closed");
    }

  } catch (error) {
    console.error("PDF generation error:", error);
    res.status(500).json({ 
      error: "Failed to generate PDF", 
      details: error.message 
    });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`✅ HTML to PDF service running on port ${port}`);
  console.log(`Health check: http://localhost:${port}/`);
  console.log(`PDF endpoint: http://localhost:${port}/generate`);
});