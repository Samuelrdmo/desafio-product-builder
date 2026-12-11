import type { Metadata } from "next";
import { Nunito_Sans, Geist_Mono } from "next/font/google";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const nunitoSans = Nunito_Sans({
  variable: "--font-aurora-body",
  subsets: ["latin"],
  display: "swap",
});
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Clínica Aurora",
  description:
    "Como está o mês da clínica, e o que fazer com o dinheiro que ainda não entrou.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${nunitoSans.variable} ${geistMono.variable} h-full`}
    >
      <body className="min-h-full">
        <a
          href="#conteudo"
          className="bg-ink sr-only rounded-xl px-4 py-2 text-white focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50"
        >
          Pular para o conteúdo
        </a>
        <TooltipProvider delayDuration={200}>
          {children}
        </TooltipProvider>
        <Toaster position="bottom-center" />
      </body>
    </html>
  );
}
