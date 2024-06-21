import { Bill, BpayResponse, Payment, SearchResult } from "@/lib/bpay/types";
import Api from "@/lib/bpay";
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
import { resourceLimits } from "worker_threads";
import { fetchBillsForCid } from "@/actions/bpay";
import { processResponse } from "@/lib/utils/client";
import { BogdResponse } from "@/types";
import { toast } from "sonner";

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
        {(!result || result.length === 0) && "бүртгэлтэй төлбөр байхгүй"}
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
        {(!result || result.length === 0) && "Хэрэглэгч олдсонгүй"}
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
        <ModalHeader>Илэрц</ModalHeader>
        <ModalBody>{body}</ModalBody>
        <ModalFooter>
          <Button color="secondary" onPress={onBack}>
            буцах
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
          <span>Төлбөрийн үлдэгдэл: </span>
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
  return (
    <Card isPressable {...props}>
      <CardHeader>{result.name}</CardHeader>
      <Divider />
      <CardBody>
        <div>
          <span>Хэрэглэгчийн код: </span>
          {result.cid}
        </div>
        <div>
          <span>хаяг: </span>
          {result.address}
        </div>
      </CardBody>
    </Card>
  );
}
