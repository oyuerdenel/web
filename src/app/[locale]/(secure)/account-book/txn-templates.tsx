"use client";
import {
  Table, TableBody, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { Template } from "@/lib/data/types";
import { useFormatter, useTranslations } from "next-intl";
import AccountData from "@/components/molecules/account-data";
import SubtitledData from "@/components/atom/subtitle-data";
import { Button, Image, ModalBody, ModalHeader } from "@heroui/react";
import RemoveButton from "@/components/atom/remove-button";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { removeTemplate } from "@/actions/txn-template";
import { BogdResponse } from "@/types";
import { processResponse } from "@/lib/utils/client";
import { AuthError } from "@/lib/utils";
import { toast } from "sonner";
import ConfirmModal from "@/components/molecules/confirm-modal";
import Transaction from "@/components/svg/transaction";

export default function TxnTemplates({ data, onDataChange = () => { } }: { data: Template[] | undefined, onDataChange?: () => void }) {
  const format = useFormatter();
  const [txnTemplate, setTxnTemplate] = useState(undefined as Template | undefined);
  const [loading, setLoading] = useState(false);
  const t = useTranslations("transfer");
  var { push } = useRouter();
  const handlePressRemoveTemplate = (t: Template) => {
    setTxnTemplate(t);
  }

  const handleConfirmRemoveTemplate = () => {
    if (!txnTemplate) return;
    setLoading(true);

    removeTemplate(txnTemplate.template_id)
      .then((rsp: BogdResponse<Template[]>) => {
        return Promise.resolve(processResponse(rsp));
      })
      .then((rsp: string) => {
        toast.success(rsp);
        onDataChange();
      })
      .catch(e => {
        if (e instanceof AuthError) {
          push("/login");
        } else if (e instanceof Error) {
          toast.error(e.message);
        } else if (!!e) {
          toast.error(e as string);
        }
      })
      .finally(() => {
        setTxnTemplate(undefined);
        setLoading(false);
      })
  }


  const handleCancelRemoveTemplate = () => {
    setTxnTemplate(undefined);
    setLoading(false);
  }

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
              <Button variant="light" color="success" isIconOnly onPress={() => {
                push(
                  `/transfer?to_account=${template.to_acc}` +
                  (template.to_bank ? `&to_bank=${template.to_bank}` : "")
                );
              }}>
                <Transaction
                  height="1.5em"
                  width="1.5em"
                  className="fill-primary"
                />
              </Button>
              <RemoveButton onPress={() => {
                handlePressRemoveTemplate(template)
              }} />
            </td>
          </TableRow>)
        })}
      </TableBody>
      <ConfirmModal loading={loading} isOpen={!!txnTemplate} onCancel={handleCancelRemoveTemplate} onConfirm={handleConfirmRemoveTemplate} >
        <ModalHeader>Дансны дэвтрээс устгах</ModalHeader>
        <ModalBody>
          Устгах?
        </ModalBody>
      </ConfirmModal>
    </Table>

}