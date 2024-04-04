import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { FiCheckCircle } from "react-icons/fi";

export default async function Page({
  searchParams,
}: {
  searchParams?: { trans_id?: string };
}) {
  const session = await getServerSession(authOptions);
  // const t = useTranslations("transaction");
  const t = await getTranslations("transaction");

  if (!session) redirect("/?callbackUrl=/transaction");

  return (
    <>
      <div className="flex p-10 items-center justify-center rounded text-success-700 border-success-700 border-1.5 float-left">
        <FiCheckCircle size="5em" />
        <span className="ml-2">{t("success")}</span>
      </div>
      <div className="clear-left">
        {t("transaction-id")}&nbsp;
        <span className="font-bold">{searchParams?.trans_id}</span>
      </div>
    </>
  );
}
