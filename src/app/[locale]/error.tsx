"use client"; // Error components must be Client Components

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/atom";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    /**
     * @todo error logging
     */
  }, [error]);
  const t = useTranslations("global");

  return (
    <div>
      <h2>{t("error.unknown-error")}</h2>
      <Button
        onPress={
          // Attempt to recover by trying to re-render the segment
          () => reset()
        }
      >
        {t("try-again")}
      </Button>
    </div>
  );
}
