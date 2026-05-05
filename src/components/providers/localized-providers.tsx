"use client";

import { CountryProvider } from "@/components/context/countries";

/**
 * Wrapper for all locale-specific providers.
 * Provides context that depends on the current locale.
 */
export function LocalizedProviders({ children }: { children: React.ReactNode }) {
  return (
    <CountryProvider>
      {children}
    </CountryProvider>
  );
}