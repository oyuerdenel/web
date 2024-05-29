"use client";

import { fetchTransactionPayees } from "@/actions/transfer";
import { Button } from "@/components/atom";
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
  Accordion,
  AccordionItem,
  Image
} from "@nextui-org/react";
import ModalBodySkeleton from "./transfer-template-skeleton";
import { useTranslations } from "next-intl";

export default function ChooseAccountBook({
  onChoosePayee = (acct: Payee) => {},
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

  const handleChoosePayee = useCallback((acct: Payee) => {
    setVisible(false);
    onChoosePayee(acct);
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Button onPress={handleOpenModal}>{t("from-account-book")}</Button>
      <Modal
        isOpen={visible}
        onOpenChange={onOpenChange}
        scrollBehavior="inside"
        backdrop="blur"
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>{t("account-book")}</ModalHeader>
              <ModalBody>
                {loading && <ModalBodySkeleton length={15} />}
                {!loading && payees.length > 0 && (
                  <Accordion variant="splitted">
                    {payees.map((payee, index) => (
                      <AccordionItem
                        key={payee.payee_id}
                        startContent={
                          <Image
                            alt={payee.notes}
                            className="w-6 h-6 object-contain"
                            src={payee.notes}
                          />
                        }
                        title={payee.payee_name}
                        subtitle={payee.to_acc}
                      >
                        <TemplateDisplayContent payee={payee} onPress={handleChoosePayee}/>
                      </AccordionItem>
                    ))}
                  </Accordion>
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

function TemplateDisplayContent({
  payee,
  onPress = () => {},
}: {
  payee: Payee;
  onPress?: (payee: Payee) => void;
}) {
  const t = useTranslations("transfer");

  return (
    <div className="flex flex-col gap-1">
      <div className="text-center">{t("receiving")}</div>
      <div className="flex justify-between">
        <span>{t("account-no")}</span>
        <span>{payee.to_acc}</span>
      </div>
      <div className="flex justify-between">
        <span>{t("account-name")}</span>
        <span>{payee.to_cust_name}</span>
      </div>
      <Button
        onPress={() => {
          onPress(payee);
        }}
      >
        {t("select")}
      </Button>
    </div>
  );
}
