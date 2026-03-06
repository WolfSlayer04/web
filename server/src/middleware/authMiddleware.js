import { supabase } from "../config/supabaseConfig.js";

/**
 * Middleware que verifica el JWT de Supabase en el header Authorization.
 */
export const authMiddleware = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        console.warn("🔒 Sin token en la petición");
        return res.status(401).json({ error: "No autorizado. Token requerido." });
    }

    const token = authHeader.split(" ")[1];
    console.log("🔑 Token recibido (primeros 30 chars):", token.slice(0, 30) + "...");

    try {
        const { data: { user }, error } = await supabase.auth.getUser(token);

        if (error) {
            console.error("❌ Supabase rechazó el token:", error.message, error.status);
            return res.status(401).json({ error: `Token inválido: ${error.message}` });
        }

        if (!user) {
            console.warn("❌ getUser no devolvió usuario");
            return res.status(401).json({ error: "Usuario no encontrado." });
        }

        console.log("✅ Usuario autenticado:", user.email);
        req.user = user;
        req.accessToken = token;
        next();
    } catch (err) {
        console.error("❌ Auth middleware error:", err.message);
        return res.status(500).json({ error: "Error al verificar autenticación." });
    }
};
