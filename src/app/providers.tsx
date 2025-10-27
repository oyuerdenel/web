"use client";

import { HeroUIProvider } from "@heroui/react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { AuthProvider } from "@/components/context/auth";
import { SensitivityProvider } from "@/components/context/sensitivity";
import { Toaster } from "@/components/ui/sonner";
import { SessionProvider } from "next-auth/react";
import { BanksProvider } from "@/components/context/banks";
import { ExchangeRateProvider } from "@/components/context/ex-rates";
import { CurrencyProvider } from "@/components/context/currencies";
import { SwiftDataProvider } from "@/components/context/swift-data";
import { CountryProvider } from "@/components/context/countries";
import { AccountProvider } from "@/components/context/account";
import { TwoFaProvider } from "@/components/context/two-fa";
import { QRProvider } from "@/components/context/two-fa-qr";
export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <HeroUIProvider>
      <AuthProvider>
        <SensitivityProvider>
          <BanksProvider>
            <ExchangeRateProvider>
              <NextThemesProvider
                attribute="class"
                themes={[
                  "light",
                  "dark",
                  "corp-light",
                  "corp-dark",
                  "citizen-light",
                  "citizen-dark",
                ]}
              >
                <TwoFaProvider>
                  <QRProvider>
                    <CurrencyProvider>
                      <SwiftDataProvider>
                        <CountryProvider>
                          <AccountProvider>
                            <SessionProvider>
                              <Toaster richColors position="top-right" closeButton />
                              {children}
                            </SessionProvider>
                          </AccountProvider>
                        </CountryProvider>
                      </SwiftDataProvider>
                    </CurrencyProvider>
                  </QRProvider>
                </TwoFaProvider>
              </NextThemesProvider>
            </ExchangeRateProvider>
          </BanksProvider>
        </SensitivityProvider>
      </AuthProvider>
    </HeroUIProvider>
  );
}
