import { getTranslations } from "next-intl/server";

export default async function ErrorPage({
  searchParams,
}: {
  searchParams: any;
}) {
  const t = await getTranslations("global.error");
  const { message, tMessage } = searchParams;
  return (
    <div className="text-center mt-8">
      <h2>{t("something-went-wrong")}</h2>
      {(message || tMessage) && <div>{message ?? t(tMessage)}</div>}
    </div>
  );
}
