import { Bill, BpayResponse, Payment, SearchResult } from "@/lib/bpay/types";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  CardProps,
  Divider,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalProps,
} from "@nextui-org/react";
import { ReactNode, useEffect, useState } from "react";
import { fetchBillsForCid } from "@/actions/bpay";
import { processResponse } from "@/lib/utils/client";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

export default function ResultModal({
  result,
  onSelectBill = () => {},
  onBack = () => {},
  ...props
}: Omit<ModalProps, "children"> & {
  onBack?: () => void;
  onSelectBill?: (bill: Bill) => void;
  result?: SearchResult[] | null;
}) {
  const t = useTranslations("bpay");
  const [payments, setPayments] = useState(undefined as Payment[] | undefined);

  const handleSelectSearchResult = (cid: string) => {
    fetchBillsForCid(cid)
      .then((rs) => {
        return Promise.resolve(processResponse(rs));
      })
      .then((rs: BpayResponse<Payment[]>) => {
        setPayments(rs.data);
      })
      .catch((e) => {
        if (e instanceof Error) {
          toast.error(e.message);
        } else if (!!e) {
          toast.error(e as string);
        }
      });
  };

  useEffect(() => {
    setPayments(undefined);
  }, [result]);

  var body: ReactNode;

  if (Array.isArray(payments)) {
    body = (
      <>
        {(!result || result.length === 0) && t("no-registered-bills")}
        {payments?.map((payment) => (
          <PaymentCard
            key={payment.id}
            payment={payment}
            onSelectBill={onSelectBill}
          />
        ))}
      </>
    );
  } else {
    body = (
      <>
        {(!result || result.length === 0) && t("customer-not-found")}
        {result?.map((rs) => (
          <ResultCard
            key={rs.cid}
            result={rs}
            onPress={() => {
              handleSelectSearchResult(rs.cid);
            }}
          />
        ))}
      </>
    );
  }

  return (
    <Modal isOpen={!!result} {...props}>
      <ModalContent>
        <ModalHeader>{t("results")}</ModalHeader>
        <ModalBody>{body}</ModalBody>
        <ModalFooter>
          <Button color="secondary" onPress={onBack}>
            {t("back")}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

function PaymentCard({
  payment,
  onSelectBill = (bill: Bill) => {},
  ...props
}: Omit<CardProps, "children" | "onPress"> & {
  payment: Payment;
  onSelectBill?: (bill: Bill) => void;
}) {
  const t = useTranslations("bpay");
  const handlePress = () => {
    if (payment.bills.length > 0) {
      onSelectBill(payment.bills[0]);
    }
  };

  return (
    <Card isPressable onPress={handlePress} {...props}>
      <CardHeader>{payment.name}</CardHeader>
      <Divider />
      <CardBody>
        <div>
          <span>{t("payment-due")}: </span>
          {payment.totalAmount}
        </div>
      </CardBody>
    </Card>
  );
}

function ResultCard({
  result,
  ...props
}: Omit<CardProps, "children"> & { result: SearchResult }) {
  const t = useTranslations("bpay");
  return (
    <Card isPressable {...props}>
      <CardHeader>{result.name}</CardHeader>
      <Divider />
      <CardBody>
        <div>
          <span>{t("customer-code")}: </span>
          {result.cid}
        </div>
        <div>
          <span>{t("address")}: </span>
          {result.address}
        </div>
      </CardBody>
    </Card>
  );
}
