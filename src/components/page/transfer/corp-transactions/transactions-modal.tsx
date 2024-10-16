"use client";
import { SensitivityMoneySpan } from "@/components/atom/money-span";
import AccountData from "@/components/molecules/account-data";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { TransferTransaction } from "@/lib/data/types";
import { Modal, ModalBody, ModalContent, ModalProps } from "@nextui-org/react";

export default function TransactionsModal({
  children,
  ...props
}: Omit<ModalProps, "children"> & {
  children: TransferTransaction[];
}) {
  const total = children.reduce(
    (totalAmount, txn0) => totalAmount + txn0.amount,
    0
  );
  return (
    <Modal {...props}>
      <ModalContent>
        <ModalBody>
          <Table>
            <TableBody>
              {children.map((txn, index) => (
                <TableRow key={txn.id}>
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
                </TableRow>
              ))}
            </TableBody>
            <TableRow>
              <TableCell colSpan={2}>Нийт:</TableCell>
              <TableCell>
                <SensitivityMoneySpan decimal="display">
                  {total}
                </SensitivityMoneySpan>
              </TableCell>
            </TableRow>
          </Table>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
