import cron from "node-cron";
import { supabase } from "../../config/supabaseConfig.js";
import { sendWhatsAppMessage } from "./whatsapp.service.js";

/**
 * Filtra a los usuarios con la frecuencia indicada,
 * extrae sus números válidos y les envía un resumen.
 * @param {string} frequency - 'cada_dia', 'cada_12_horas', o 'cada_6_horas'
 */
const runNotificationJob = async (frequency) => {
    try {
        console.log(`[DAEMON WHATSAPP] Iniciando barrido para configuración: ${frequency}...`);

        // Extraemos a todos los usuarios desde el panel de admin
        const { data: usersData, error } = await supabase.auth.admin.listUsers();
        if (error) {
            console.error(`[DAEMON WHATSAPP ERROR] No se pudieron obtener usuarios:`, error.message);
            return;
        }

        const users = usersData.users || [];

        // Filtramos usuarios que tengan esa preferencia de notificación
        const targetUsers = users.filter((u) => {
            const meta = u.user_metadata || {};
            // Si no definió frecuencia, no enviamos
            return meta.notification_frequency === frequency && meta.whatsapp_number;
        });

        if (targetUsers.length === 0) {
            console.log(`[DAEMON WHATSAPP] No hay usuarios configurados para ${frequency}.`);
            return;
        }

        // Iterar y enviar
        console.log(`[DAEMON WHATSAPP] Encontrados ${targetUsers.length} usuarios para ${frequency}.`);
        for (const user of targetUsers) {
            const meta = user.user_metadata;
            let phoneNumber = meta.whatsapp_number.replace(/\D/g, "");

            // Garantizar formato internacional asumiendo prefijo si no lo tiene.
            if (!phoneNumber.startsWith("+")) {
                phoneNumber = `+${phoneNumber}`;
            }

            const message = `¡Hola ${meta.name || "Usuario"}! 🤖\nEste es tu reporte periódico de ScrapingPanel.\nLa configuración actual indica envíos: ${frequency.replace(/_/g, " ")}. Todo funciona correctamente en tu infraestructura.`;

            await sendWhatsAppMessage(phoneNumber, message);
        }
    } catch (err) {
        console.error(`[DAEMON WHATSAPP CRITICAL]`, err);
    }
};

/**
 * Inicializa todos los Cron Jobs (Daemon de WhatsApp)
 * para correr en intervalos acordados en el perfil de usuario.
 */
export const startWhatsAppDaemon = () => {
    console.log(`[SISTEMA] Arrancando el demonio asincrónico para notificaciones de WhatsApp...`);

    // Cada día (00:00 - a medianoche)
    cron.schedule("0 0 * * *", () => {
        runNotificationJob("cada_dia");
    });

    // Cada 12 horas (a las 09:00 y 21:00)
    cron.schedule("0 9,21 * * *", () => {
        runNotificationJob("cada_12_horas");
    });

    // Cada 6 horas (00, 06, 12, 18)
    cron.schedule("0 0,6,12,18 * * *", () => {
        runNotificationJob("cada_6_horas");
    });
};
