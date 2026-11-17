import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GR Inovação | Gestão de Inovação e Melhoria Contínua",
  description: "Sistema de Gestão de Inovação e Melhoria Contínua - Metalúrgica GR",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-fundo text-grafite font-sans">
        {children}
      </body>
    </html>
  );
}
