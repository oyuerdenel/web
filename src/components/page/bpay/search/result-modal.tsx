import { BillResult } from "@/lib/bpay/types";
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
import { resourceLimits } from "worker_threads";

export default function ResultModal({
  result,
  onSelectBill = () => {},
  onBack = () => {},
  ...props
}: Omit<ModalProps, "children"> & {
  onBack?: () => void;
  onSelectBill?: (bill: BillResult) => void;
  result?: BillResult[] | null;
}) {
  return (
    <Modal isOpen={!!result} {...props}>
      <ModalContent>
        <ModalHeader>Илэрц</ModalHeader>
        <ModalBody>
          {(!result || result.length === 0) && "Хэрэглэгч олдсонгүй"}
          {result?.map((rs) => (
            <ResultCard
              key={rs.cid}
              result={rs}
              onPress={() => {
                onSelectBill(rs);
              }}
            />
          ))}
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onPress={onBack}>
            буцах
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

function ResultCard({
  result,
  ...props
}: Omit<CardProps, "children"> & { result: BillResult }) {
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
