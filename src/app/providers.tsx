"use client";

import { NextUIProvider } from "@nextui-org/react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { AuthProvider } from "@/components/context/auth";
import { SensitivityProvider } from "@/components/context/sensitivity";
import { Toaster } from "@/components/ui/sonner";
export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <NextUIProvider>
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
            <Toaster richColors position="bottom-right" closeButton />
            {children}
          </NextThemesProvider>
        </SensitivityProvider>
      </AuthProvider>
    </NextUIProvider>
  );
}
