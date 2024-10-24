"use client";
import IconBoxText from "@/components/atom/icon-box-text";
import { SensitivityMoneySpan } from "@/components/atom/money-span";
import AccountData from "@/components/molecules/account-data";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { TransactionStatus, TransferTransaction } from "@/lib/data/types";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalHeader,
  ModalProps,
  Tooltip,
} from "@nextui-org/react";
import { useTranslations } from "next-intl";
import { CiCircleAlert, CiCircleCheck, CiClock1 } from "react-icons/ci";
import { TbSum } from "react-icons/tb";
import TransactionStatusIcon from "../read/transaction-status-icon";

export default function TransactionsModal({
  children,
  type = 0,
  ...props
}: Omit<ModalProps, "children"> & {
  children: TransferTransaction[];
  type?: number;
}) {
  const t = useTranslations("transfer");
  const total = children.reduce(
    (totalAmount, txn0) => totalAmount + (!txn0.success ? txn0.amount : 0),
    0
  );

  const totalFailed = children.reduce(
    (totalAmount, txn0) => totalAmount + (txn0.success ? txn0.amount : 0),
    0
  );

  const numFailed = children.reduce(
    (totalAmount, txn0) => totalAmount + (txn0.success ? 1 : 0),
    0
  );

  return (
    <Modal {...props}>
      <ModalContent>
        <ModalHeader>{t("bulk-transfer-list")}</ModalHeader>
        <ModalBody>
          <Table>
            <TableBody>
              {children.map((txn, index) => {
                let icon = (
                  <CiClock1 className="text-default-600 text-[1.5em]" />
                );
                if (type == TransactionStatus.COMPLETE) {
                  icon = <TransactionStatusIcon type={type} txn={txn} />;
                }
                return (
                  <TableRow key={`${txn.trans_id}_${index}`}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>
                      <AccountData currency={txn.trg_curr} name={txn.trg_bank}>
                        {txn.trg_acc}
                      </AccountData>
                    </TableCell>
                    <TableCell className="text-end">
                      <SensitivityMoneySpan decimal="display">
                        {txn.amount}
                      </SensitivityMoneySpan>
                    </TableCell>
                    <TableCell>{icon}</TableCell>
                  </TableRow>
                );
              })}
              <TableRow>
                <TableCell colSpan={2} className="text-end">
                  <IconBoxText
                    icon={<TbSum className="text-[2em]" />}
                    subtitle={t("total-num-of-txns", {
                      total: children.length - numFailed,
                    })}
                  >
                    {t("total-amount")}
                  </IconBoxText>
                </TableCell>
                <TableCell className="text-end">
                  <SensitivityMoneySpan decimal="display">
                    {total}
                  </SensitivityMoneySpan>
                </TableCell>
                {totalFailed > 0 && (
                  <TableCell>
                    <Tooltip
                      showArrow={true}
                      content={t.rich("failed-transactions-amount", {
                        num: numFailed,
                        amount: (chunks) => (
                          <span className="text-warning">
                            (
                            <SensitivityMoneySpan decimal="display">
                              {totalFailed}
                            </SensitivityMoneySpan>
                            )
                          </span>
                        ),
                      })}
                      classNames={{
                        content: ["flex flex-row gap-1"],
                      }}
                      color="default"
                      placement="top-end"
                    >
                      <span>
                        <CiCircleAlert className="text-warning text-[1.5em]" />
                      </span>
                    </Tooltip>
                  </TableCell>
                )}
              </TableRow>
            </TableBody>
          </Table>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
