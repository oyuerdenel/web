import { TransactionStatus, TransferTransaction } from "@/lib/data/types";
import { Tooltip } from "@nextui-org/react";
import { ReactNode } from "react";
import { CiCircleAlert, CiCircleCheck } from "react-icons/ci";

export default function TransactionStatusIcon({
  txn,
  type = 0,
}: {
  txn: TransferTransaction;
  type?: number;
}) {
  let icon: ReactNode;
  if (type == TransactionStatus.COMPLETE) {
    if (!txn.success)
      icon = (
        <Tooltip
          showArrow={true}
          content={txn.return_msg}
          color="success"
          placement="top-end"
          classNames={{
            content: "text-default-50",
          }}
        >
          <span>
            <CiCircleCheck className="text-success text-[1.5em]" />
          </span>
        </Tooltip>
      );
    else
      icon = (
        <Tooltip
          showArrow={true}
          content={txn.return_msg}
          color="warning"
          placement="top-end"
        >
          <span>
            <CiCircleAlert className="text-warning text-[1.5em]" />
          </span>
        </Tooltip>
      );
  }
  return icon;
}
