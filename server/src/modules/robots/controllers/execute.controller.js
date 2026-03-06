import { executeRobotService } from "../services/executeRobotService.js";
import { sendWhatsAppMessage } from "../../notifications/whatsapp.service.js";

export const executeRobotController = async (req, res) => {
  try {
    // Pasamos tanto el ID del robot como el ID del usuario autenticado
    const data = await executeRobotService(req.params.id, req.user.id);

    // Enviar notificación instantánea si el usuario tiene un número configurado
    const meta = req.user.user_metadata || {};
    if (meta.whatsapp_number && meta.notification_frequency !== "nunca") {
      let phoneNumber = meta.whatsapp_number.replace(/\D/g, "");
      if (!phoneNumber.startsWith("+")) phoneNumber = `+${phoneNumber}`;

      const contactName = meta.name || req.user.email;

      // Formateamos los resultados para que se vean bien en WhatsApp
      let message = `🤖 Hola ${contactName}, el robot (ID: ${req.params.id}) completó su ejecución.\n\n📊 *Datos extraídos (${data.length} en total):*\n`;

      if (data && data.length > 0) {
        // Tomamos los primeros 10-15 para no saturar la pantalla del celular
        const limitItems = data.slice(0, 10);

        limitItems.forEach((item, index) => {
          let valor = item.value;
          // A veces el valor o texto es un JSON con {titulo, url}, intentamos parsearlo para que se vea más natural
          try {
            const parsed = JSON.parse(valor);
            if (parsed && typeof parsed === "object") {
              valor = parsed.titulo ? `${parsed.titulo} - ${parsed.url || ""}` : JSON.stringify(parsed);
            }
          } catch (e) {
            // Si no es JSON, se queda como un string de texto normal
          }

          // Recortar si el valor es demanasiado largo
          if (valor.length > 100) valor = valor.substring(0, 97) + "...";

          message += `\n🔸 *${item.field_name}*: ${valor}`;
        });

        if (data.length > 10) {
          message += `\n\n_...y ${data.length - 10} registros adicionales. Entra a tu ScrapingPanel para verlos todos._\n`;
        }
      } else {
        message += `\n_No se lograron extraer datos en esta ejecución._`;
      }

      // Enviamos el mensaje en "background" para no retrasar la respuesta de la API
      sendWhatsAppMessage(phoneNumber, message).catch(err => console.error("Fallo enviando WA", err));
    }

    res.json(data);
  } catch (error) {
    console.error("❌ executeRobotController error:", error);
    res.status(500).json({ error: error.message, stack: error.stack });
  }
};