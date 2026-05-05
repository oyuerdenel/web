import { LocalizedProviders } from "@/components/providers/localized-providers";

/**
 * Layout for the [locale] segment.
 * Provides locale-aware context to all routes at this level.
 */
export default function LocaleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LocalizedProviders>
      {children}
    </LocalizedProviders>
  );
}