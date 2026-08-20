import Script from 'next/script';
import "./globals.css";

export const metadata = {
  title: "LinkTrucho | Detector de Estafas",
  description: "Chequeá si un enlace es posta o es trucho. Detectá estafas de WhatsApp, sitios de phishing y cuentos del tío al instante.",
  keywords: [
    "estafa", "phishing", "seguridad", "antivirus", "verificar link", "argentina", 
    "mercadopago estafa", "trucho", "cuento del tio", "fraude", "link falso", 
    "robo de datos", "ciberseguridad", "virus whatsapp", "estafa whatsapp", 
    "link sospechoso", "detector de phishing", "es posta", "es falso", 
    "verificador de urls", "anses estafa", "banco estafa", "bloquear fraude",
    "scam", "urlhaus", "osint argentina", "ciberdelito", "naranja x estafa"
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <head>
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4770026040606897"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
