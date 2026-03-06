import app from "./app.js";
import { startWhatsAppDaemon } from "./modules/notifications/whatsapp.daemon.js";

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
  startWhatsAppDaemon();
});