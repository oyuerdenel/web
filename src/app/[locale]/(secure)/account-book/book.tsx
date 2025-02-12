"use client";
import {
  Table, TableBody, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { Payee } from "@/lib/data/types";
import { useTranslations } from "next-intl";
import AccountData from "@/components/molecules/account-data";
import SubtitledData from "@/components/atom/subtitle-data";
import { Image } from "@heroui/react";
import { RemoveButton } from "@/components/atom";
import IconButton from "@/components/atom/icon-button";
import { LuCircleX } from "react-icons/lu";

export default function Book({ data }: { data: Payee[] | undefined }) {
  const t = useTranslations("transfer");
  return Array.isArray(data) &&
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("account")}</TableHead>
          <TableHead>{t("saved-name")}</TableHead>
          <TableHead></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map(row => (<TableRow>
          <td className="p-md" key={row.payee_id}>
            <AccountData
              name={row.to_cust_name}
              bankCode={row.to_bank}
              icon={
                <Image
                  alt={row.to_bank}
                  className="w-6 h-6 object-contain"
                  src={row.notes}
                />
              }
              disableActions
            >
              {row.to_acc}
            </AccountData>
          </td>
          <td className="p-md">
            <SubtitledData subtitle="" nowrap>
              {row.payee_name}
            </SubtitledData>
          </td>
          <td>
            <RemoveButton />
          </td>
        </TableRow>))}
      </TableBody>
    </Table>

}