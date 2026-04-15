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
  EmongoliaRequest,
  EmongoliaResponse,
} from "@/lib/data/etax.types";
import { Account, ApiResponse } from "@/lib/data/types";
import { processResponse } from "@/lib/utils";
import { BogdResponse } from "@/types";
import { Button, Checkbox, useDisclosure } from "@heroui/react";
import { useTranslations } from "next-intl";
import { useEffect, useState, useCallback, useMemo } from "react";
import { toast } from "sonner";

export default function PageClient({ }: {}) {
  const t_emongolia = useTranslations("emongolia");
  const t_bpay = useTranslations("bpay");
  const t = useTranslations("transfer");
  const [isIndeterminate, setIndeterminate] = useState(false);
  const [allSelected, setAllSelected] = useState(false);
  const [selected, setSelected] = useState([] as string[]);
  const [fromAccount, setSelectedAcct] = useState(
    undefined as Account | undefined
  );
  const [error, setError] = useState("");
  const [resultMessage, setResultMessage] = useState("" as string);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [sending, setSending] = useState(false);
  const [resultModalIsOpen, setResultModalIsOpen] = useState(false);
  const [success, setSuccess] = useState(false);
  const [invoices, setInvoices] = useState([] as EmongoliaInvoice[]);
  const [loading, setLoading] = useState(true);

  /**
   * per row handler declarations
   */
  const handleInvoiceCheckMap = useMemo(() => {
    const handlers = new Map<string, (checked: boolean) => void>();
    invoices.forEach(inv => {
      handlers.set(inv.ref_num, (checked: boolean) => {
        setSelected(prev =>
          checked
            ? [...prev, inv.ref_num]
            : prev.filter(ref => ref !== inv.ref_num)
        );
      });
    });
    return handlers;
  }, [invoices]);

  const handelAllCheck = (val: boolean) => {
    // setAllSelected(val);
    if (val) {
      setSelected(invoices.map((r) => r.ref_num));
    } else {
      setSelected([]);
    }
  };

  const handleConfirmModal = (password: string, otp?: string) => {
    const selectedRefNumbers = selectedInvoices.reduce(
      (total, r) =>
        total + r.ref_num + ",",
      ""
    );


    setSending(true);
    const body: EmongoliaRequest = {
      password: password || otp || "",
      from_acc: fromAccount?.account_no || "",
      invoices: selectedRefNumbers
    };

    (reqPayEmongolia(body) as Promise<BogdResponse<EmongoliaResponse>>)
      .then((response) => {
        const resp = processResponse(
          response
        ) as ApiResponse<EmongoliaResponse>;
        setSuccess(true);
        setResultModalIsOpen(true);
        setResultMessage(String(resp.message ?? ""));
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

  const handleCloseResultModal = () => {
    setResultModalIsOpen(false);
    setError("");
    setResultMessage("");
  };

  const handleBillPayPress = useCallback(() => {
    onOpen();
  }, [onOpen]);

  useEffect(() => {
    setLoading(true);
    fetchEmongolia().then((resp: any) => {
      const invoice = processResponse(resp) as EmongoliaInvoiceResponse;
      setInvoices(invoice.invoices);
    })
      .catch((e) => {
        toast.error(e as string);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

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

  const totalAmount = useMemo(() => {
    return invoices.reduce(
      (total, r) => total + r.amount + r.fee,
      0
    );
  }, [invoices]);


  const selectedInvoices = useMemo(() => {
    return invoices.filter((r) => selected.includes(r.ref_num));
  }, [invoices, selected]);



  const totalSelectedAmount = useMemo(() => {
    return selectedInvoices.reduce(
      (total, r) => total + r.amount + r.fee,
      0
    );
  }, [selectedInvoices]);

  return (
    <div>
      <h1 className="font-bold mb-md">{t_emongolia('invoice')}</h1>
      <label htmlFor="fromAccount" className="mb-md">
        {t("outgoing-account")}
      </label>
      {/*
        * @todo дансны сонголт хэсгийг сайжруулах, дансны үлдэгдэл харуулах, мөн зөвхөн татвар төлөхөд ашиглаж болох данснуудыг шүүх
      */}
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
            <TableHead>{t_emongolia('number')}</TableHead>
            <TableHead>{t_emongolia('account-number')}</TableHead>
            <TableHead>{t_emongolia('account-name')}</TableHead>
            <TableHead>{t_emongolia('amount')}</TableHead>
            <TableHead>{t_emongolia('biller')}</TableHead>
            <TableHead>{t_emongolia('fee')}</TableHead>
            <TableHead>{t_emongolia('description')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading &&
            Array.from({ length: 5 }).map((_, i) => (
              <TableSkeletonRow key={i} />
            ))
          }
          {!loading && invoices.length === 0 && (
            <TableRow>
              <TableCell colSpan={8} className="text-center py-lg text-default-500">
                {t_emongolia("no-invoices")}
              </TableCell>
            </TableRow>
          )}
          {invoices?.map((r) => (
            <TableRow key={`ref_${r.ref_num}`}>
              <TableCell>
                <Checkbox
                  isSelected={selected.includes(r.ref_num)}
                  onValueChange={handleInvoiceCheckMap.get(r.ref_num)}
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
                <span>{t_emongolia('total-amount')}:</span>
                <MoneySpan>
                  {totalAmount}
                </MoneySpan>
                <Button
                  isDisabled={!fromAccount || selected.length == 0}
                  onPress={handleBillPayPress}
                  color="primary"
                >
                  {t_bpay("pay-bill")}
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
            {selectedInvoices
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
                {t_emongolia("all")}:
              </td>
              <td className="text-end font-semibold text-lg border-t border-t-default-400">
                <MoneySpan>
                  {totalSelectedAmount}
                </MoneySpan>
              </td>
            </tr>
          </tbody>
        </table>
        {error && <span className="text-warning">{error}</span>}
      </ConfirmOtpModal>
      <ResponseModal
        size="sm"
        isOpen={resultModalIsOpen}
        success={success}
        onClose={handleCloseResultModal}
      >
        {success && (
          <ResponseSuccess title={t("success")}>
            <div>{resultMessage}</div>
          </ResponseSuccess>
        )}
        {!success && (
          <ResponseFailed title={t("failed")}>{resultMessage}</ResponseFailed>
        )}
      </ResponseModal>
    </div>
  );
}
const TableSkeletonRow = () => {
  return (
    <TableRow>
      <TableCell>
        <div className="h-4 w-4 bg-default-300 rounded animate-pulse"></div>
      </TableCell>
      <TableCell>
        <div className="h-4 w-20 bg-default-300 rounded animate-pulse"></div>
      </TableCell>
      <TableCell>
        <div className="h-4 w-24 bg-default-300 rounded animate-pulse"></div>
      </TableCell>
      <TableCell>
        <div className="h-4 w-24 bg-default-300 rounded animate-pulse"></div>
      </TableCell>
      <TableCell>
        <div className="h-4 w-24 bg-default-300 rounded animate-pulse"></div>
      </TableCell>
      <TableCell>
        <div className="h-4 w-24 bg-default-300 rounded animate-pulse"></div>
      </TableCell>
      <TableCell>
        <div className="h-4 w-24 bg-default-300 rounded animate-pulse"></div>
      </TableCell>
      <TableCell>
        <div className="h-4 w-24 bg-default-300 rounded animate-pulse"></div>
      </TableCell>
    </TableRow>
  )
}
