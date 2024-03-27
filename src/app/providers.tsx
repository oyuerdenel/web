'use client'

import { NextUIProvider } from '@nextui-org/react'
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { AuthProvider } from '@/components/context/auth';
import { SensitivityProvider } from '@/components/context/sensitivity';

export default function Providers({ children}: { children: React.ReactNode }) {
  return (
    <NextUIProvider>
      <AuthProvider>
        <SensitivityProvider>
          <NextThemesProvider attribute="class" themes={['irgen', 'light', 'dark']}>
              {children}
          </NextThemesProvider>
        </SensitivityProvider>
      </AuthProvider>
    </NextUIProvider>
  )
}