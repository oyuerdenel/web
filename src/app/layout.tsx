import type { Metadata } from "next";

import Providers from "@/app/providers";
import "./globals.css";
import { getTranslations } from "next-intl/server";
import { Nunito } from 'next/font/google';
import { cn } from "@/lib/tailwindUtils";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";

const nunito = Nunito({
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
  display: 'swap',
  variable: '--font-nunito',
})

export const metadata: Metadata = {
  title: "Богд банк",
  description: "Итгэл түгээнэ",
  keywords:
    "Богд банк, Bogd bank, bogd, богд, bank, банк, Bogd baiguulaga, байгуулагын банк, интернет банк, corporate, corp, итгэл түгээнэ, banking, loan, saving, currency, rate, calculator, зээл, хадгаламж, валют, ханш, тооцоолуур",
};

export default async function RootLayout({
  children,
  params: { locale },
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  const t = await getTranslations("global");
  const ProvidersWithTranslations = WithTranslationsProvider(Providers, [
    "global",
    "security",
    "transfer",
  ]);

  return (
    <html lang={locale} suppressHydrationWarning className={cn("font-sans antialiased", nunito.variable, "bg-default-200")}>
      <body className="text-base">
        <ProvidersWithTranslations>
          {children}
        </ProvidersWithTranslations>
      </body>
    </html>
  );
}
