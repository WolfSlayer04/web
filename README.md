# Web Scraping Platform (ScrapingPanel)

![ScrapingPanel](https://img.shields.io/badge/Platform-Web_Scraper-blue)
![React](https://img.shields.io/badge/React-18.x-61dafb?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Database-3ECF8E?logo=supabase&logoColor=white)
![WhatsApp](https://img.shields.io/badge/WhatsApp_Web.js-Notifications-25D366?logo=whatsapp&logoColor=white)

Plataforma moderna y eficiente para la gestión, ejecución y monitoreo de robots de Web Scraping.

## 🚀 Últimas Actualizaciones (Features Recientes)

Este repositorio contiene las funcionalidades más recientes de ScrapingPanel:

### 1. Autenticación Rediseñada y Localizada
- **Traducción al Español:** Todas las interfaces de Login y Registro fueron traducidas al español para mejorar la experiencia del usuario local.
- **Limpieza de UI:** Se eliminaron los botones de inicio de sesión con redes sociales (Google, GitHub) y enlaces de documentación que no aportaban valor directo.
- **Términos y Condiciones:** Implementación de casillas de validación y notas de privacidad como requisito obligatorio en el flujo de autenticación.

### 2. Gestión de Perfil de Usuario
- **Modal de Perfil Dinámico:** Nueva ventana interactiva accesible desde el navbar principal.
- **Alertas de WhatsApp:** Los usuarios ahora pueden registrar su **Número de WhatsApp** (con código de país) directamente en su perfil.
- **Control de Frecuencia:** Posibilidad de configurar cada cuánto desean recibir resúmenes del Scraping (al momento, cada día, cada 12 horas, cada 6 horas o nunca).

### 3. Sistema Demoníaco de Notificaciones por WhatsApp (Backend)
- **Integración con WhatsApp Web:** Se retiró el SDK de Twilio a favor de `whatsapp-web.js` para permitir el envío oficial de mensajes de WhatsApp utilizando una sesión auténtica (vía QR).
- **Cron Jobs (Demonio):** Se implementó un motor asíncrono con `node-cron` que corre en segundo plano (`whatsapp.daemon.js`). Este motor lee la base de usuarios de Supabase, clasifica a los usuarios según sus preferencias horarias y les envía reportes automatizados.
- **Notificaciones Instantáneas y Formateadas:** Al ejecutar un *scraper* manualmente, el sistema detecta si el usuario está suscrito y le envía un WhatsApp inmediato con un reporte rico en detalles. Analiza el JSON extraído y formatea los primeros 10-15 artículos de forma bonita (con títulos y URLs) para que se visualicen correctamente en el celular del usuario en tiempo real.

---

## 🛠️ Tecnologías Clave

- **Frontend:** React, Redux Toolkit, Lucide React, Vanilla CSS.
- **Backend:** Node.js, Express, Playwright (Scraping Engine).
- **Base de Datos & Auth:** Supabase.
- **Automatización & Mensajería:** Node-Cron, WhatsApp-Web.js, Puppeteer, QRCode-Terminal.

---

## 💻 Instalación y Ejecución

### Requisitos
- Node.js versión 16+
- Cuenta en Supabase
- Celular con cuenta de WhatsApp activa (para vincular la sesión como Bot)

### Configuración del Backend (Server)
```bash
cd server
npm install
```
Asegúrate de configurar las credenciales en tu `.env` (Ignorado en este repositorio por seguridad):
```env
SUPABASE_URL=tu_url
SUPABASE_KEY=tu_service_key
PORT=4000
```
Para ejecutar el servidor y activar el Bot de WhatsApp:
```bash
npm run dev
```
> **Nota de Seguridad del Bot:** Al correr el backend, la terminal mostrará un gran código QR. Desde tu aplicación móvil de WhatsApp, dirígete a "Dispositivos Vinculados" y escanea el código. Esto validará tu sesión para despachar los mensajes de `whatsapp-web.js`. *(Las credenciales de sesión se guardan de forma local y no se suben a Git).*

### Configuración del Frontend (Client)
```bash
cd client/web-scrapping
npm install
npm run dev
```
El cliente estará disponible normalmente en `http://localhost:5173`.

---

## 📝 Notas de Desarrollo
- Si WhatsApp devuelve un error de tipo `No LID for user`, el sistema lo intercepta en la actualidad transformando automáticamente el número telefónico ingresado dentro de la libreta de direcciones interna del API de WhatsApp `(_serialized ID)` mediante el formato `@c.us` asegurando la entrega ininterrumpida.
- La extracción por Playwright puede configurarse para tomar tanto datos sueltos como arreglos de objetos complejos o JSONs. El módulo de notificaciones de WhatsApp está adaptado para desenredarlos todos en tiempo récord.
