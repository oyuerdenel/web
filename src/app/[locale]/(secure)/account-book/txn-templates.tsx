"use client";
import {
  Table, TableBody, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { Template } from "@/lib/data/types";
import { useFormatter, useTranslations } from "next-intl";
import AccountData from "@/components/molecules/account-data";
import SubtitledData from "@/components/atom/subtitle-data";
import { Image } from "@heroui/react";
import RemoveButton from "@/components/atom/remove-button";
import { CiCircleRemove } from "react-icons/ci";

export default function TxnTemplates({ data }: { data: Template[] | undefined }) {
  const t = useTranslations("transfer");
  const format = useFormatter();

  return Array.isArray(data) &&
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("account")}</TableHead>
          <TableHead>{t("saved-name")}</TableHead>
          <TableHead>{t("amount")}</TableHead>
          <TableHead></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map(template => {

          const formattedNumber = format.number(
            template.amount == -0 ? 0 : template.amount,
            {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            }
          );
          return (<TableRow key={template.template_id}>
            <td className="p-md ">
              <AccountData
                name={template.to_cust_name}
                currency={template.curr_code}
                bankCode={template.to_bank}
                icon={
                  <Image
                    alt={template.to_bank}
                    className="w-6 h-6 object-contain"
                    src={template.logo_url}
                  />
                }
                disableActions
              >
                {template.to_acc}
              </AccountData>
            </td>
            <td className="p-md">
              <SubtitledData subtitle="" nowrap>
                {template.template_name}
              </SubtitledData>
            </td>
            <td className="p-md">
              <SubtitledData
                subtitle=""
                className="text-end"
                classNames={{ subtitle: "text-end" }}
                nowrap
              >
                {formattedNumber}
              </SubtitledData>
            </td>
            <td>
              <RemoveButton />
            </td>
          </TableRow>)
        })}
      </TableBody>
    </Table>

}