"use client";

import MoneySpan from "@/components/atom/money-span";
import SubtitledData from "@/components/atom/subtitle-data";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Account, EtaxDetail, EtaxInvoice } from "@/lib/data/types";
import { Button, Checkbox, Modal, useDisclosure } from "@heroui/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { AccountSelect } from "../../transfer";
import ConfirmModal from "./confirm-modal";
import { InvoicePaymentBody, Payment } from "@/lib/data/etax.types";
import ResponseModal, { ResponseFailed, ResponseSuccess } from "@/components/modal/response";
import ListEmpty from "@/components/atom/list-empty";

export default function Result({ details, children, invoiceId, onNeedsRefresh = () => { } }: { onNeedsRefresh?: () => void, details?: EtaxDetail[], children: EtaxInvoice[], invoiceId?: string | undefined }) {
  const t = useTranslations("payment");
  const [selected, setSelected] = useState([] as string[]);
  const [amount, setAmount] = useState(0);
  const [fee, setFee] = useState(0);
  const [invoiceBody, setInvoiceBody] = useState(undefined as InvoicePaymentBody | undefined);
  const [finishedModalVisible, setFinishedModalVisible] = useState(false);
  const [paymentSuccessful, setPaymentSuccessful] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [payments, setPayments] = useState(undefined as Payment[] | undefined)
  const { isOpen, onOpen, onClose } = useDisclosure();

  const [fromAccount, setSelectedAcct] = useState(
    undefined as Account | undefined
  );

  const handleSelectAllChange = (value: boolean) => {
    if (value) {
      setAmount(children.reduce((total, inv) => (total + inv.amount), 0));
      setFee(children.reduce((total, inv) => (total + inv.fee), 0));
      setSelected(children.map(i => i.invoice_no));
    }
    else {
      setAmount(0);
      setFee(0)
      setSelected([]);
    }
    setInvoiceBody(undefined);
  }

  const handleInvSelect = (inv_no: string, value: boolean) => {
    const inv = children.find(inv => inv.invoice_no == inv_no);

    if (value) {
      const newSelected = [...selected];
      newSelected.push(inv_no);
      setSelected(newSelected);
      setAmount(prev => prev + (inv?.amount || 0));
      setFee(prev => prev + (inv?.fee || 0));
    } else {
      const newSelected = [...selected];
      newSelected.splice(newSelected.indexOf(inv_no), 1);
      setSelected(newSelected);
      setAmount(prev => prev - (inv?.amount || 0));
      setFee(prev => prev - (inv?.fee || 0));
    }
    setInvoiceBody(undefined);
  }

  const handlePayment = () => {
    if (!fromAccount || !selected || selected.length <= 0 || !invoiceId) return;
    const invoiceData = children.filter(inv => selected.includes(inv.invoice_no))
      .map(inv => ({ invoice_no: inv.invoice_no, amount: inv.amount }));

    setInvoiceBody({
      account_no: fromAccount.account_no,
      invoice_id: invoiceId,
      invoice_no: JSON.stringify(invoiceData)
    });

    // console.log(invoiceData);
    onOpen();
  };

  const handlePaymentFinished = (success: boolean = false, payments?: Payment[], errorMessage?: string) => {
    setFinishedModalVisible(true);
    setPaymentSuccessful(success);
    if (!success) setErrorMessage(errorMessage as string);
    else setPayments(payments as Payment[]);
    onNeedsRefresh();
  };

  return <div>
    {details && Array.isArray(details) && details.length > 0 &&
      <div className="flex flex-row flex-flex-wrap gap-sm max-w-sm p-md">
        {details.map(d => <SubtitledData key={d.label} reversed nowrap subtitle={d.label}>{d.value}</SubtitledData>)}
      </div>}
    <Table className="mt-ssm">
      <TableHeader>
        <TableRow>
          <TableHead>
            <Checkbox
              isIndeterminate={selected.length > 0 && selected.length < children.length}
              isSelected={selected.length == children.length}
              onValueChange={handleSelectAllChange} />
          </TableHead>
          <TableHead>
            {t("_number")}
          </TableHead>
          <TableHead>
            {t("year")}
          </TableHead>
          <TableHead>
            {t("branch")}
          </TableHead>
          <TableHead>
            {t("sub_branch")}
          </TableHead>
          <TableHead>
            {t("type")}
          </TableHead>
          <TableHead>
            {t("amount")}
          </TableHead>
          <TableHead>
            {t("fee")}
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {children.map(inv => <TableRow key={inv.invoice_no}>
          <TableCell>
            <Checkbox
              isSelected={selected.includes(inv.invoice_no)}
              onValueChange={(value) => {
                handleInvSelect(inv.invoice_no, value);
              }} />
          </TableCell>
          <TableCell>
            {inv.invoice_no}
          </TableCell>
          <TableCell>
            {inv.year}
          </TableCell>
          <TableCell className="whitespace-nowrap">
            {inv.branch}
          </TableCell>
          <TableCell className="whitespace-nowrap">
            {inv.sub_branch}
          </TableCell>
          <TableCell className="whitespace-nowrap">
            {inv.tax_type}
          </TableCell>
          <TableCell className="text-end">
            <MoneySpan>
              {inv.amount}
            </MoneySpan>
          </TableCell>
          <TableCell className="text-end">
            <MoneySpan>
              {inv.fee}
            </MoneySpan>
          </TableCell>
        </TableRow>)}
        {(!Array.isArray(children) || children.length == 0) &&
          <ListEmpty />
        }
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={6}></TableCell>
          <TableCell className="text-end">
            <MoneySpan>{amount}</MoneySpan>
          </TableCell>
          <TableCell className="text-end">
            <MoneySpan>{fee}</MoneySpan>
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell colSpan={8} className="text-end">
            <div className="flex gap-sm justify-end items-center">
              <label htmlFor="fromAccount">{t("outgoing-account")}:</label>
              {/*
                * @todo дансны сонголт хэсгийг сайжруулах, дансны үлдэгдэл харуулах, мөн зөвхөн татвар төлөхөд ашиглаж болох данснуудыг шүүх
              */}
              <AccountSelect
                showTitle={false}
                id="fromAccount"
                className="w-[22rem]"
                classNames={{ trigger: "bg-background" }}
                onSelectionChange={(accts) => {
                  if (accts.length > 0) setSelectedAcct(accts[0]);
                  else setSelectedAcct(undefined);
                }}
              />
              <Button color="primary" isDisabled={!amount || !fee || !fromAccount}
                onPress={handlePayment}>{t("pay")}</Button>
            </div>
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
    <ConfirmModal
      isOpen={isOpen}
      onClose={onClose}
      fromAccount={fromAccount}
      amount={amount + fee}
      body={invoiceBody}
      onFinished={handlePaymentFinished}
      title={
        <div className="flex flex-row items-center gap-sm">
          E-Tax Төлбөр
        </div>
      }>
      <table>
        <tbody>
          <tr>
            <td className="text-end">Нийт төлбөр:</td><td className="text-end"><MoneySpan>{amount}</MoneySpan></td>
          </tr>
          <tr>
            <td className="text-end">Нийт шимтгэл:</td><td className="text-end"><MoneySpan>{fee}</MoneySpan></td>
          </tr>
          <tr className="border-t-1  font-semibold text-lg">
            <td className="text-end">Нийт:</td><td className="text-end"><MoneySpan>{amount + fee}</MoneySpan></td>
          </tr>
        </tbody>
      </table>
    </ConfirmModal>
    <ResponseModal
      isOpen={finishedModalVisible}
      success={paymentSuccessful}
      onClose={() => {
        setFinishedModalVisible(false);
      }}
    >
      {paymentSuccessful && (
        <ResponseSuccess
          title={t("success")}
        >
          {/**
            * @todo  өнгө үзэмж сайжруулах
            */}
          <Table>
            <TableHeader>
              <TableHead>№</TableHead>
              <TableHead></TableHead>
              <TableHead></TableHead>
              <TableHead className="text-end">{t("amount")}</TableHead>
              <TableHead></TableHead>
            </TableHeader>
            <TableBody>
              {Array.isArray(payments) && payments.length > 0 && payments.map(p =>
                <TableRow key={p.txn_jrno} className={!p.txn_success ? "bg-danger-300" : ""}>
                  <TableCell>{p.txn_jrno}</TableCell>
                  <TableCell>{p.cust_acc}</TableCell>
                  <TableCell>{p.tax_type_name}</TableCell>
                  <TableCell className="text-end"><MoneySpan>{+p.amount}</MoneySpan></TableCell>
                  <TableCell className={p.txn_success ? "text-success" : "text-danger"}>{p.txn_message}</TableCell>
                </TableRow>
              )}{
                (!Array.isArray(payments) || payments.length == 0) &&
                <ListEmpty />
              }
            </TableBody>
          </Table>
        </ResponseSuccess>
      )}
      {!paymentSuccessful && (
        <ResponseFailed title={t("failed")}>{errorMessage}</ResponseFailed>
      )}
    </ResponseModal>
  </div >
}