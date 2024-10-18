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
    (totalAmount, txn0) => totalAmount + txn0.amount,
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
                  if (!txn.success)
                    icon = (
                      <Tooltip
                        showArrow={true}
                        content={txn.return_msg}
                        color="success"
                        placement="top-end"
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
                return (
                  <TableRow key={`${txn.trans_id}_${index}`}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>
                      <AccountData currency={txn.trg_curr} name={txn.trg_bank}>
                        {txn.trg_acc}
                      </AccountData>
                    </TableCell>
                    <TableCell>
                      <SensitivityMoneySpan decimal="display">
                        {txn.amount}
                      </SensitivityMoneySpan>
                    </TableCell>
                    <TableCell>{icon}</TableCell>
                  </TableRow>
                );
              })}
              <TableRow>
                <TableCell colSpan={2} className="">
                  <IconBoxText
                    icon={<TbSum className="text-[2em]" />}
                    subtitle={t("total-num-of-txns", {
                      total: children.length,
                    })}
                  >
                    {t("total-amount")}
                  </IconBoxText>
                </TableCell>
                <TableCell>
                  <SensitivityMoneySpan decimal="display">
                    {total}
                  </SensitivityMoneySpan>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
