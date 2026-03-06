import pkg from 'whatsapp-web.js';
const { Client, LocalAuth } = pkg;
import qrcode from 'qrcode-terminal';

console.log("[SISTEMA WHATSAPP] Iniciando cliente...");

// Configurar el cliente para usar una sesión local y Puppeteer
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

let isReady = false;

// Evento que se dispara para pedirle al usuario que escanee el QR
client.on('qr', (qr) => {
    console.log('\n===================================================================');
    console.log('📱 DEBES ESCANEAR ESTE CÓDIGO QR CON TU WHATSAPP (Dispositivos Vinculados)');
    console.log('===================================================================');
    // Genera y muestra un código QR en la consola de comandos
    qrcode.generate(qr, { small: true });
});

// Evento de que el bot ya está online y vinculado a tu número
client.on('ready', () => {
    console.log('✅ Cliente de WhatsApp Web está LISTO y VINCLUADO con éxito!');
    isReady = true;
});

client.on('auth_failure', (msg) => {
    console.error('❌ Fallo de autenticación en WhatsApp:', msg);
});

// Iniciar el cliente de puppeteer
client.initialize();

/**
 * Servicio genérico para enviar mensajes de WhatsApp.
 * @param {string} to - Número de teléfono del usuario (+52123...)
 * @param {string} message - El texto del mensaje
 */
export const sendWhatsAppMessage = async (to, message) => {
    if (!isReady) {
        console.warn(`[WHATSAPP AVISO] El cliente aún no está listo o falta escanear el QR. Mensaje no enviado: ${message}`);
        return false;
    }

    try {
        // En whatsapp-web.js, el destinatario debe limpiar signos y espacios y acabar en @c.us (Formato de ID de chat)
        let cleanNumber = to.replace(/\D/g, ""); // "5215512345678"

        // Para evitar errores como "No LID for user", validamos el número con getNumberId
        const numberDetails = await client.getNumberId(cleanNumber);

        if (!numberDetails) {
            console.error(`[ERROR WHATSAPP] El número ${to} no está registrado en WhatsApp o el formato es incorrecto.`);
            return false;
        }

        const serializedNumber = numberDetails._serialized; // Devuelve el formato correcto, ej: "5215512345678@c.us"

        await client.sendMessage(serializedNumber, message);
        console.log(`[WHATSAPP ENVIADO EXITOSAMENTE] a ${serializedNumber}`);
        return true;
    } catch (error) {
        console.error(`[ERROR WHATSAPP] Falló envío a ${to}:`, error.message);
        return false;
    }
};
