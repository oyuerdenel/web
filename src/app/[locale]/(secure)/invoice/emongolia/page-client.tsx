"use client";
import { fetchEmongolia, reqPayEmongolia } from "@/actions/etax";
import MoneySpan from "@/components/atom/money-span";
import Panel from "@/components/atom/panel";
import Subtitle from "@/components/atom/subtitle";
import Title from "@/components/atom/title";
import ResponseModal, {
  ResponseFailed,
  ResponseSuccess,
} from "@/components/modal/response";
import ConfirmOtpModal from "@/components/organism/confirm-otp-modal";
import { AccountSelect } from "@/components/page/transfer";
import Section from "@/components/page/transfer-section";
import SectionHeader from "@/components/page/transfer/transfer-section-header";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import {
  EmongoliaInvoice,
  EmongoliaInvoiceResponse,
  EmongoliaResponse,
} from "@/lib/data/etax.types";
import { Account, ApiResponse } from "@/lib/data/types";
import { Invoice } from "@/lib/smartpayment/types";
import { AuthError, processResponse } from "@/lib/utils";
import { BogdResponse } from "@/types";
import { Button, Checkbox, useDisclosure } from "@heroui/react";
import { getSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import errorMap from "zod/locales/en.js";

export default function PageClient({}: {}) {
  const t = useTranslations("transfer");
  const [payments, setPayments] = useState(null as Invoice | null);
  const [isIndeterminate, setIndeterminate] = useState(false);
  const [allSelected, setAllSelected] = useState(false);
  const [selected, setSelected] = useState([] as string[]);
  const [fromAccount, setSelectedAcct] = useState(
    undefined as Account | undefined
  );
  const [regNo, setRegNo] = useState("");
  const [error, setError] = useState("");
  const [resultMessage, setResultMessage] = useState("" as string);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [sending, setSending] = useState(false);
  const [resultModal, setResultModal] = useState(false);
  const [success, setSuccess] = useState(false);
  const [invoices, setInvoices] = useState([] as EmongoliaInvoice[]);
  var { push } = useRouter();
  const handleCheck = (r: EmongoliaInvoice, val: boolean) => {
    if (val) {
      setSelected([...selected, r.ref_num]);
    } else {
      setSelected(selected.filter((ref) => ref != r.ref_num));
    }
  };
  const handelAllCheck = (val: boolean) => {
    // setAllSelected(val);
    if (val) {
      setSelected(invoices.map((r) => r.ref_num));
    } else {
      setSelected([]);
    }
  };
  const handleConfirmModal = (password: string, otp?: string) => {
    const refNo_sum = invoices.reduce(
      (total, r) =>
        total + (selected.includes(r.ref_num) ? r.ref_num + "," : ""),
      ""
    );
    console.log("refNo_sum",refNo_sum)
    setSending(true);
    const body = {
      password: password || otp,
      from_acc: fromAccount,
      invoices: refNo_sum,
      register_code: regNo,
    };

    console.log("body", body);
    //@ts-ignore
    (reqPayEmongolia(body) as Promise<BogdResponse<EmongoliaResponse>>)
      .then((response) => {
        console.log("");
        const resp = processResponse(
          response
        ) as ApiResponse<EmongoliaResponse>;
        setSuccess(resp.success);
        setResultModal(true);
        setResultMessage(String(resp.message));
      })
      .catch((e) => {
        if (e instanceof Error) {
          setError(e.message);
          toast.error(e.message);
        } else if (!!e) {
          setError(e as string);
          toast.error(e as string);
        }
      })
      .finally(() => {
        setSending(false);
      });
  };
  useEffect(() => {
    getSession().then((session) => {
      if (session?.user) {
        const regNumber = session.user.regNo;
        // setRegNo(regNumber);
        setRegNo("ХЕ80091911");
      }
    });
  }, []);

  useEffect(() => {
    if (!regNo) return;
    fetchEmongolia(regNo).then((resp: any) => {
      const invoice = processResponse(resp) as EmongoliaInvoiceResponse;
      setInvoices(invoice.invoices);
    });
  }, [regNo]);

  useEffect(() => {
    if (selected.length == invoices.length) {
      setAllSelected(true);
      setIndeterminate(false);
    } else if (selected.length == 0) {
      setAllSelected(false);
      setIndeterminate(false);
    } else {
      setIndeterminate(true);
    }
  }, [selected]);
  const handleConfirmModalClose = () => {
    onClose();
  };
  const payClose = () => {
    onClose();
  };
  return (
    <div>
      <h1 className="font-bold mb-md">Нэхэмжлэх</h1>
      <label htmlFor="fromAccount" className="mb-md">{t("outgoing-account")}</label>
        <AccountSelect
          id="fromAccount"
          className="w-96 mb-md"
          aria-label={t("outgoing-account")}
          onSelectionChange={(accts) => {
            if (accts.length > 0) setSelectedAcct(accts[0]);
            else setSelectedAcct(undefined);
          }}
        />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>
              <Checkbox
                isSelected={allSelected}
                isIndeterminate={isIndeterminate}
                onValueChange={handelAllCheck}
              />
            </TableHead>
            <TableHead>Дугаар</TableHead>
            <TableHead>Шилжих дансны дугаар</TableHead>
            <TableHead>Шилжих дансны нэр</TableHead>
            <TableHead>Дүн</TableHead>
            <TableHead>Нэхэмжлэгч</TableHead>
            <TableHead>Шимтгэл</TableHead>
            <TableHead>Утга</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices?.map((r) => (
            <TableRow key={`ref_${r.ref_num}`}>
              <TableCell>
                <Checkbox
                  isSelected={selected.includes(r.ref_num)}
                  onValueChange={(val) => {
                    handleCheck(r, val);
                  }}
                />
              </TableCell>
              <TableCell>{r.ref_num}</TableCell>
              <TableCell>{r.to_account}</TableCell>
              <TableCell>{r.to_account_name}</TableCell>
              <TableCell>{r.amount}</TableCell>
              <TableCell>{r.payee_name}</TableCell>
              <TableCell>{r.fee}</TableCell>
              <TableCell>{r.description}</TableCell>
            </TableRow>
          ))}
          <TableRow>
            <TableCell></TableCell>
            <TableCell></TableCell>
            <TableCell></TableCell>
            <TableCell></TableCell>
            <TableCell></TableCell>
            <TableCell></TableCell>
            <TableCell></TableCell>
            <TableCell className="text-end">
              <div className="flex flex-row gap-md items-center justify-end">
                <span>
                  Нийт төлөх:
                </span>
                <MoneySpan>
                  {invoices.reduce(
                    (total, r) =>
                      total +
                      (selected.includes(r.ref_num) ? r.amount + r.fee : 0),
                    0
                  )}
                </MoneySpan>
                <Button
                  isDisabled={!fromAccount}
                  onPress={() => {
                    onOpen();
                    // setIsOpenPay(true)
                  }}
                  color="primary"
                >
                  Төлбөр төлөх
                </Button>
              </div>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
      <ConfirmOtpModal
        onClose={handleConfirmModalClose}
        onSubmit={handleConfirmModal}
        isOpen={isOpen}
        sending={sending}
      >
        <Section>
          <SectionHeader>{t("outgoing-account")}</SectionHeader>
          <Panel>
            <Subtitle>{fromAccount?.account_name}</Subtitle>
            <Title>{fromAccount?.account_no}</Title>
          </Panel>
        </Section>
        <table>
          <tbody>
            {invoices
              .filter((d) => selected.includes(d.ref_num))
              .map((d) => (
                <tr key={d.ref_num}>
                  <td>
                    {d.to_account_name} {d.payee_name}
                  </td>
                  <td className="text-end">
                    <MoneySpan>{d.amount + d.fee}</MoneySpan>
                  </td>
                </tr>
              ))}
            <tr>
              <td className="font-semibold text-lg border-t border-t-default-400">
                Нийт
              </td>
              <td className="text-end font-semibold text-lg border-t border-t-default-400">
                <MoneySpan>
                  {invoices.reduce(
                    (total, r) =>
                      total +
                      (selected.includes(r.ref_num) ? r.amount + r.fee : 0),
                    0
                  )}
                </MoneySpan>
              </td>
            </tr>
          </tbody>
        </table>
        {error && <span className="text-warning">{error}</span>}
      </ConfirmOtpModal>
      <ResponseModal
        size="sm"
        isOpen={resultModal}
        success={success}
        onClose={() => {
          setResultModal(false);
        }}
      >
        {success && (
            <ResponseSuccess
              title={t("success")}
            >
              <div>
                {resultMessage}
              </div>
            </ResponseSuccess>
          )}
          {!success && (
            <ResponseFailed title={t("failed")}>{resultMessage}</ResponseFailed>
          )}
      </ResponseModal>
      {/* <PaymentModal
        isOpen={isOpenpay}
        onClose={payClose}
        fromAccount={fromAccount}
        title={
          <div className="flex flex-row items-center gap-sm">
            <EMongolia size="2rem" />
            E-Моngolia Төлбөр
          </div>
        }
      >
        <table>
          <tbody>
            {invoices
              .filter((d) => selected.includes(d.ref_num))
              .map((d) => (
                <tr key={d.ref_num}>
                  <td>
                    {d.to_account_name} {d.payee_name}
                  </td>
                  <td className="text-end">
                    <MoneySpan>{d.amount+d.fee}</MoneySpan>
                  </td>
                </tr>
              ))}
            <tr>
              <td className="font-semibold text-lg border-t border-t-default-400">
                Нийт
              </td>
              <td className="text-end font-semibold text-lg border-t border-t-default-400">
                <MoneySpan>
                  {invoices.reduce(
                    (total, r) =>
                      total + (selected.includes(r.ref_num) ? (r.amount + r.fee) : 0),
                    0
                  )}
                </MoneySpan>
              </td>
            </tr>
          </tbody>
        </table>
      </PaymentModal> */}
    </div>
  );
}
