import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Punto de Reclamos | Servicios Financieros",
  description:
    "Portal oficial para la gestión, registro y seguimiento transparente de reclamos financieros.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col text-slate-900 font-sans">
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-1">
            <p className="font-medium text-slate-700">
              Sistema de Gestión de Reclamos y Solicitudes Ciudadanas
            </p>
            <p>
              Cumplimiento normativo y compromiso de respuesta dentro del plazo de 5 días
              hábiles.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
