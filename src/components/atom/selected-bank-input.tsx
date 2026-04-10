import { Bank } from "@/lib/data/types";
import { getBankLogo } from "@/lib/utils";
import { Image, Spinner } from "@heroui/react";
import { useTranslations } from "next-intl";
import { CONTENT_LABEL_CLASS } from "./input";
/**
 *
 * @todo Input component-той ижил style-тай болгох. Ижил утгатай болгосон ч Input placeholder зөрүүтэй харагдаад байгаа.
 */

export function SelectedBankInput({
  bank,
  isLoading,
}: {
  bank?: Bank;
  isLoading?: boolean;
}) {
  const t = useTranslations("transfer");
  return (
    <div className="flex items-center gap-sm rounded-medium border border-default-100 bg-default/5 px-md py-sm min-h-[3rem]">
      {isLoading ? (
        <Spinner />
      ) : (
        bank && (
          <Image
            alt={bank.bank_name}
            className="w-[1.5rem] h-[1.5rem] object-contain"
            src={getBankLogo(bank)}
          />
        )
      )}
      <div className="flex flex-col items-start">
        <span
          className={`${bank ? "text-sm" : "text-md"} ${CONTENT_LABEL_CLASS} scale-85`}
        >
          {t("bank")}
        </span>
        <span>{bank?.bank_name || ""}</span>
      </div>
    </div>
  );
}
