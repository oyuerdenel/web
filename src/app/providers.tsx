"use client";

import { HeroUIProvider } from "@heroui/react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { AuthProvider } from "@/components/context/auth";
import { SensitivityProvider } from "@/components/context/sensitivity";
import { Toaster } from "@/components/ui/sonner";
import { SessionProvider } from "next-auth/react";
export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <HeroUIProvider>
      <AuthProvider>
        <SensitivityProvider>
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
            <SessionProvider>
              <Toaster richColors position="top-right" closeButton />
              {children}
            </SessionProvider>
          </NextThemesProvider>
        </SensitivityProvider>
      </AuthProvider>
    </HeroUIProvider>
  );
}
