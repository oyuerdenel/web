"use client";
import {
  Table, TableBody, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { Payee } from "@/lib/data/types";
import { useTranslations } from "next-intl";
import AccountData from "@/components/molecules/account-data";
import SubtitledData from "@/components/atom/subtitle-data";
import { Button, Image, Modal, ModalBody, ModalHeader } from "@heroui/react";
import { RemoveButton } from "@/components/atom";
import ConfirmModal from "@/components/molecules/confirm-modal";
import { useState } from "react";
import { removePayee } from "@/actions/payee";
import { BogdResponse } from "@/types";
import { processResponse } from "@/lib/utils/client";
import { AuthError } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Transaction from "@/components/svg/transaction";

export default function Book({ data, onDataChange = (data: Payee[]) => { } }: { data: Payee[] | undefined, onDataChange?: (data: Payee[]) => void }) {
  const [payee, setPayee] = useState(undefined as Payee | undefined);
  const [loading, setLoading] = useState(false);
  const t = useTranslations("transfer");
  const { push } = useRouter();
  const handlePressRemovePayee = (p: Payee) => {
    setPayee(p);
  }

  const handleConfirmRemovePayee = () => {
    if (!payee) return;
    setLoading(true);

    removePayee(payee.payee_id)
      .then((rsp: BogdResponse<Payee[]>) => {
        return Promise.resolve(processResponse(rsp));
      })
      .then((rsp: Payee[]) => {
        onDataChange(rsp);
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
        setPayee(undefined);
        setLoading(false);
      })
  }


  const handleCancelRemovePayee = () => {
    setPayee(undefined);
    setLoading(false);
  }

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
        {data.map(row => (<TableRow key={row.payee_id}>
          <td className="p-md">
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
            <Button variant="light" color="danger" isIconOnly onPress={() => {
                push(
                  `/transfer?to_account=${row.to_acc}` +
                  (row.to_bank ? `&to_bank=${row.to_bank}` : "")
                );
              }}>
              <Transaction
                height="1.5em"
                width="1.5em"
                className="fill-primary-foreground"
              />
            </Button>
            <RemoveButton onPress={() => {
              handlePressRemovePayee(row);
            }} />
          </td>
        </TableRow>))}
      </TableBody>
      <ConfirmModal loading={loading} isOpen={!!payee} onCancel={handleCancelRemovePayee} onConfirm={handleConfirmRemovePayee} >
        <ModalHeader>Дансны дэвтрээс устгах</ModalHeader>
        <ModalBody>
          Устгах?
        </ModalBody>
      </ConfirmModal>
    </Table>

}