import express from "express";
import { scrapeAmazonPreview } from "../preview/previewAmazon.js";

const router = express.Router();

/**
 * GET /api/preview/amazon?url=https://amazon.com/dp/...
 * Devuelve los campos del producto Amazon con sus valores actuales
 * y los selectores CSS para que el frontend los previsualice.
 */
router.get("/amazon", async (req, res) => {
    const { url } = req.query;

    if (!url) {
        return res.status(400).json({ error: "Se requiere el parámetro ?url=" });
    }

    try {
        const fields = await scrapeAmazonPreview(url);
        res.json({ fields });
    } catch (err) {
        console.error("❌ Error en preview Amazon:", err.message);
        res.status(500).json({ error: err.message });
    }
});

export default router;
