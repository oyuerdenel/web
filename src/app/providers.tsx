'use client'

import { NextUIProvider } from '@nextui-org/react'
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { AuthProvider } from '@/components/context/auth';

export default function Providers({ children}: { children: React.ReactNode }) {
  return (
    <NextUIProvider>
      <AuthProvider>
        <NextThemesProvider attribute="class">
            {children}
        </NextThemesProvider>
      </AuthProvider>
    </NextUIProvider>
  )
}