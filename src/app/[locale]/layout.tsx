import type { Metadata } from 'next'

//import { Manrope, Roboto, Roboto_Serif } from 'next/font/google'

import Providers from "@/app/providers";
import '../globals.css';
import { getTranslations } from 'next-intl/server';
import { Inter as FontSans } from "next/font/google"
import { cn } from "@/lib/tailwindUtils"
import WithTranslationsProvider from '@/components/atom/with-translations-provider';

const fontSans = FontSans({
  subsets: ["latin"],
  variable: "--font-sans",
})
export const metadata: Metadata = {
  title: 'Богд банк',
  description: 'Итгэл түгээнэ',
  keywords: "Богд банк, Bogd bank, bogd, богд, bank, банк, Bogd baiguulaga, байгуулагын банк, интернет банк, corporate, corp, итгэл түгээнэ, banking, loan, saving, currency, rate, calculator, зээл, хадгаламж, валют, ханш, тооцоолуур"
}

export default async function RootLayout({
  children,
  params: { locale }
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {

  const t = await getTranslations('global');
  const ProvidersWithTranslations = WithTranslationsProvider(Providers, ["global", "security"]);

  return (
    <html lang={locale} suppressHydrationWarning >
      {/* <body className={manrope.className}> */}
      <body
        className={cn(
          "bg-background font-sans antialiased",
          fontSans.variable
        )}
        >
        <ProvidersWithTranslations>
          {children}
        </ProvidersWithTranslations>
      </body>
    </html >
  )
}
