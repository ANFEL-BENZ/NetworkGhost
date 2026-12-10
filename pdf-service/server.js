
import express from "express";
import puppeteer from "puppeteer";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.post("/generate-report", async (req, res) => {
    let browser;

    try {
        browser = await puppeteer.launch({
            headless: true
        });

        const page = await browser.newPage();

        const data = encodeURIComponent(JSON.stringify(req.body || {}));
        await page.goto(`http://localhost:5173/report?data=${data}`, {
            waitUntil: "networkidle0"
        });

        // Wait until the report is fully rendered
        await page.waitForSelector("#report-ready");

        // Generate PDF
        const pdf = await page.pdf({
            format: "A4",
            landscape: false,
            printBackground: true,
            preferCSSPageSize: true,
            displayHeaderFooter: true,
            footerTemplate: `
                <div style="font-size:9px; width:100%; text-align:center;">
                    NetworkGhost | Page
                    <span class="pageNumber"></span>
                    of
                    <span class="totalPages"></span>
                </div>
            `,
            headerTemplate: "<div></div>",
            margin: {
                top: "20mm",
            bottom: "20mm",
                left: "15mm",
                right: "15mm"
            }
        });

        res.set({
            "Content-Type": "application/pdf",
            "Content-Disposition":
                'attachment; filename="NetworkGhost-Report.pdf"'
        });

        res.send(Buffer.from(pdf));

    } catch (error) {
        console.error("PDF generation error:", error);

        res.status(500).json({
            error: "Failed to generate PDF"
        });

    } finally {
        if (browser) {
            await browser.close();
        }
    }
});

app.listen(3001, () => {
    console.log("PDF service running on port 3001");
});
