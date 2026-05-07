"use client";

import { CountryProvider } from "@/components/context/countries";
import { SwiftDataProvider } from "../context/swift-data";

/**
 * Wrapper for all locale-specific providers.
 * Provides context that depends on the current locale.
 */
export function LocalizedProviders({ children }: { children: React.ReactNode }) {
  return (
    <SwiftDataProvider>
      <CountryProvider>
        {children}
      </CountryProvider>
    </SwiftDataProvider>
  );
}