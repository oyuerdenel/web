"use client";

import { fetchTransactionPayees } from "@/actions/transfer";
import { useAuth } from "@/components/context/auth";
import { Payee } from "@/lib/data/types";
import { AuthError } from "@/lib/utils";
import { processResponse } from "@/lib/utils/client";
import { BogdResponse } from "@/types";
import { useCallback, useState } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Image,
  Button,
} from "@heroui/react";
import ModalBodySkeleton from "./transfer-template-skeleton";
import { useTranslations } from "next-intl";
import AccountData from "@/components/molecules/account-data";
import SubtitledData from "@/components/atom/subtitle-data";
import { LuBookMarked } from "react-icons/lu";

export default function ChooseAccountBook({
  onChoosePayee = (acct: Payee) => { },
}: {
  onChoosePayee?: (acct: Payee) => void;
}) {
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [payees, setPayees] = useState([] as Payee[]);
  const { onOpenAuthRequiredModal } = useAuth();
  const t = useTranslations("transfer");

  const onOpenChange = useCallback((isOpen: boolean) => {
    setVisible(isOpen);
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleOpenModal = useCallback(() => {
    setVisible(true);
    setLoading(true);
    (fetchTransactionPayees() as Promise<BogdResponse<Payee[]>>)
      .then((rsp) => {
        var payees = processResponse(rsp) as Payee[];
        setPayees(payees);
      })
      .catch((e) => {
        if (e instanceof AuthError) {
          onOpenAuthRequiredModal("/transfer");
        } else {
          throw e;
        }
      })
      .finally(() => {
        setLoading(false);
      });
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChoosePayee = (acct: Payee) => {
    setVisible(false);
    onChoosePayee(acct);
    //eslint-disable-next-line react-hooks/exhaustive-deps
  };

  return (
    <>
      <Button onPress={handleOpenModal}  className="w-full bg-content2  font-semibold">
        <LuBookMarked className="text-base" />
        {t("from-account-book")}
      </Button>
      <Modal
        isOpen={visible}
        onOpenChange={onOpenChange}
        scrollBehavior="inside"
        backdrop="blur"
        size="xl"
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>{t("account-book")}</ModalHeader>
              <ModalBody>
                {loading && <ModalBodySkeleton length={15} />}
                {!loading && payees.length > 0 && (
                  <table>
                    <tbody>
                      {payees.map((payee) => (
                        <PayeeRow
                          key={payee.payee_id}
                          payee={payee}
                          onPress={() => {
                            handleChoosePayee(payee);
                          }}
                        />
                      ))}
                    </tbody>
                  </table>
                )}
                {!loading && payees.length == 0 && (
                  <span>{t("account-book-empty")}</span>
                )}
              </ModalBody>
              <ModalFooter>
                <Button color="danger" variant="light" onPress={onClose}>
                  {t("close")}
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  );
}

function PayeeRow({
  payee,
  onPress = () => { },
}: {
  payee: Payee;
  onPress?: () => void;
}) {
  const t = useTranslations("transfer");
  return (
    <tr
      className="border border-content4 cursor-pointer hover:bg-gray-100"
      onClick={onPress}
    >
      <td className="p-md ">
        <AccountData
          name={payee.to_cust_name}
          bankCode={payee.to_bank}
          icon={
            <Image
              alt={payee.to_bank}
              className="w-6 h-6 object-contain"
              src={payee.notes}
            />
          }
          disableActions
          reversed
          switched
          className="font-semibold"
        >
          {payee.to_acc}
        </AccountData>
      </td>
      <td className="p-md">
        <SubtitledData
          subtitle={t("saved-name")}
          nowrap
          reversed
          className="font-semibold">
          {payee.payee_name}
        </SubtitledData>
      </td>
    </tr>
  );
}
