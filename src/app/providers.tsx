'use client'

import { NextUIProvider } from '@nextui-org/react'
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { AuthProvider } from '@/components/context/auth';
import { SensitivityProvider } from '@/components/context/sensitivity';
import { Toaster } from "@/components/ui/toaster"

export default function Providers({ children}: { children: React.ReactNode }) {
  return (
    <NextUIProvider>
      <AuthProvider>
        <SensitivityProvider>
          <NextThemesProvider attribute="class" themes={['corp-light', 'corp-dark', 'citizen-light', 'citizen-dark',]}>
              <Toaster />
              {children}
          </NextThemesProvider>
        </SensitivityProvider>
      </AuthProvider> 
    </NextUIProvider>
  )
} 