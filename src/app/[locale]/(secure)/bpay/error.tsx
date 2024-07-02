"use client";
import { Button } from "@nextui-org/react";
import { useTranslations } from "next-intl";

export default function ErrorBoundry({  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const t = useTranslations("global");
  return (
    <div className="text-center mt-8">
      <h2>{t("error.something-went-wrong")}</h2>
      <div>code: {error.digest}</div>
      <Button onPress={reset}>{t("try-again")}</Button>
    </div>
  );
}
