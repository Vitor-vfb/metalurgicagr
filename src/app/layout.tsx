import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GR Inovação | Gestão de Melhorias e Inovação",
  description: "Sistema de Gestão de Inovação e Melhoria Contínua - Metalúrgica GR",
  icons: {
    icon: "/logopreta.png",
  },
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
