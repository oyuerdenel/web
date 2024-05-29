import type { Metadata } from 'next'

//import { Manrope, Roboto, Roboto_Serif } from 'next/font/google'

import Providers from "@/app/providers";
import '../globals.css';
import { processResponse } from '@/lib/utils';
import { fetchExchangeRates } from '@/actions/public';
import { getTranslations } from 'next-intl/server';
import Sidebar from '@/components/organism/sidebar';
import ExchangeRates from '@/components/organism/exrates';
import SidebarItem from '@/components/organism/sidebar-item';
import { useTranslations } from 'next-intl';
import { Inter as FontSans } from "next/font/google"
import { cn } from "@/lib/tailwindUtils"
import WithTranslationsProvider from '@/components/atom/with-translations-provider';

// const manrope = Manrope({
//   subsets: ['latin'],
//   weight: ['400','500','600','700','800']
// })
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
  //const exchangeRates = processResponse(await fetchExchangeRates());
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
          {/*
          <Sidebar>
            <ExchangeRates exrates={exchangeRates} />
            <SidebarItem title="test">dfasdf asdf sadf asdf <br />dsfsdfsdf<br /></SidebarItem>
          </Sidebar>
          */}
        </ProvidersWithTranslations>
      </body>
    </html >
  )
}
