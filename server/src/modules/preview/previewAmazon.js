import { chromium } from "playwright";

/**
 * Extrae los datos del producto Amazon de forma estructurada,
 * junto con los selectores CSS usados para obtenerlos.
 * Así el frontend puede pre-rellenar el formulario con esos selectores.
 */
export const scrapeAmazonPreview = async (url) => {
    const browser = await chromium.launch({
        headless: true,
        args: ["--disable-blink-features=AutomationControlled", "--no-sandbox"],
    });

    const context = await browser.newContext({
        userAgent:
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36",
        viewport: { width: 1280, height: 800 },
    });

    await context.addInitScript(() => {
        Object.defineProperty(navigator, "webdriver", { get: () => false });
    });

    const page = await context.newPage();

    // Bloquear recursos innecesarios para más velocidad
    await page.route("**/*", (route) => {
        const type = route.request().resourceType();
        if (type === "media" || type === "font") return route.abort();
        route.continue();
    });

    try {
        if (!url.startsWith("http")) url = `https://${url}`;

        await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });

        // Intentar esperar el titulo del producto
        try {
            await page.waitForSelector("#productTitle", { timeout: 15000 });
        } catch {
            // continuar aunque no aparezca
        }

        // ─── Definición de los campos con sus selectores CSS ───
        const FIELDS = [
            {
                key: "nombre",
                label: "Nombre del Producto",
                selector: "#productTitle",
                type: "text",
            },
            {
                key: "precio",
                label: "Precio",
                // #corePrice_feature_div es el contenedor principal del precio real
                // .apex-pricetopay-value contiene el precio de compra actual
                selector: "#corePrice_feature_div .apex-pricetopay-value .a-offscreen, #corePrice_feature_div .a-offscreen",
                type: "text",
                single: true,
            },
            {
                key: "precio_original",
                label: "Precio Original (tachado)",
                selector: "#corePrice_feature_div .basisPrice .a-offscreen, #corePriceDisplay_desktop_feature_div .basisPrice .a-offscreen",
                type: "text",
                single: true,
            },
            {
                key: "rating",
                label: "Rating (estrellas)",
                selector: "#acrPopover .a-size-base",
                type: "text",
            },
            {
                key: "num_reviews",
                label: "Número de Reseñas",
                selector: "#acrCustomerReviewText",
                type: "text",
            },
            {
                key: "imagen_principal",
                label: "Imagen Principal",
                selector: "#landingImage",
                type: "image",
            },
            {
                key: "disponibilidad",
                label: "Disponibilidad",
                selector: "#availability span",
                type: "text",
            },
            {
                key: "marca",
                label: "Marca",
                selector: "#bylineInfo",
                type: "text",
            },
            {
                key: "descripcion_breve",
                label: "Descripción Breve",
                selector: "#feature-bullets .a-list-item",
                type: "text",
            },
        ];

        const results = [];

        for (const field of FIELDS) {
            try {
                const el = await page.$(field.selector);
                if (!el) {
                    results.push({ ...field, value: null, found: false });
                    continue;
                }

                let value = null;

                if (field.type === "image") {
                    value =
                        (await el.getAttribute("data-old-hires")) ||
                        (await el.getAttribute("data-src")) ||
                        (await el.getAttribute("src"));
                } else {
                    // Los elementos .a-offscreen usan CSS clip/position:absolute
                    // innerText() puede devolver "" en ellos, por eso se usa textContent como fallback
                    const rawText =
                        (await el.innerText().catch(() => "")) ||
                        (await el.textContent().catch(() => ""));
                    value = rawText?.trim() || null;
                }

                results.push({ ...field, value, found: !!value });
            } catch {
                results.push({ ...field, value: null, found: false });
            }
        }

        await browser.close();
        return results;
    } catch (err) {
        await browser.close();
        throw err;
    }
};
