"use client";
import { fetchEmongolia } from "@/actions/account";
import MoneySpan from "@/components/atom/money-span";
import PaymentModal from "@/components/page/invoice/payment-modal";
import { AccountSelect } from "@/components/page/transfer";
import EMongolia from "@/components/svg/e-mongolia";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { EmongoliaInvoice, EmongoliaInvoiceResponse } from "@/lib/data/etax.types";
import { Account } from "@/lib/data/types";
import { Invoice } from "@/lib/smartpayment/types";
import { AuthError } from "@/lib/utils";
import { processResponse } from "@/lib/utils/client";
import { Button, Checkbox, useDisclosure } from "@heroui/react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

const data = [
  {
    ref_num: "000008",
    tamount: 50000,
    craccount: "10090000000",
    craccountname: "Төрийн үйлчилгээний цахим төлбөр",
    tmean: "ID:484;6356745,Тендерийн төлбөр",
    payee_id: "9073353",
    payee_name: "Хэнтий аймгийн Дэлгэрхаан сумын соёлын төв",
    payer_reg: "6356745",
    payer_name: "Өмгөөллийн Эф Би Эл Си ХХН",
    payment_desc: "Тендерийн төлбөр",
    payment_rel_id: "регистр",
    payment_ref: "ТТТХХК/20240101026/02/01",
    payment_type: "Хураамж",
    payment_rel_name: "Урилгын дугаар",
  },
  {
    ref_num: "202406260008215909a",
    tamount: 50000,
    craccount: "10090000000",
    craccountname: "Төрийн үйлчилгээний цахим төлбөр",
    tmean: "ID:497;6356745,Тендерийн төлбөр",
    payee_id: "9073353",
    payee_name: "Хэнтий аймгийн Дэлгэрхаан сумын соёлын төв",
    payer_reg: "6356745",
    payer_name: "Өмгөөллийн Эф Би Эл Си ХХН",
    payment_desc: "Тендерийн төлбөр",
    payment_rel_id: "регистр",
    payment_ref: "ТТТХХК/20240101026/02/01",
    payment_type: "Хураамж",
    payment_rel_name: "Урилгын дугаар",
  },
  {
    ref_num: "000004",
    tamount: 50000,
    craccount: "10090000000",
    craccountname: "Төрийн үйлчилгээний цахим төлбөр",
    tmean: "ID:477;GOV:000004",
    payee_id: "9073353",
    payee_name: "Хэнтий аймгийн Дэлгэрхаан сумын соёлын төв",
    payer_reg: "6356745",
    payer_name: "Өмгөөллийн Эф Би Эл Си ХХН",
    payment_desc: "Тендерийн төлбөр",
    payment_rel_id: "регистр",
    payment_ref: "ТТТХХК/20240101026/02/01",
    payment_type: "Хураамж",
    payment_rel_name: "Урилгын дугаар",
  },
  {
    ref_num: "000007",
    tamount: 50000,
    craccount: "10090000000",
    craccountname: "Төрийн үйлчилгээний цахим төлбөр",
    tmean: "ID:478;6356745,Тендерийн төлбөр",
    payee_id: "9073353",
    payee_name: "Хэнтий аймгийн Дэлгэрхаан сумын соёлын төв",
    payer_reg: "6356745",
    payer_name: "Өмгөөллийн Эф Би Эл Си ХХН",
    payment_desc: "Тендерийн төлбөр",
    payment_rel_id: "ТШ11321321321",
    payment_ref: "ТТТХХК/20240101026/02/01",
    payment_type: "Хураамж",
    payment_rel_name: "Урилгын дугаар",
  },
  {
    ref_num: "20240626000821590",
    tamount: 50000,
    craccount: "10090000000",
    craccountname: "Төрийн үйлчилгээний цахим төлбөр",
    tmean: "ID:495;6356745,Тендерийн төлбөр",
    payee_id: "9073353",
    payee_name: "Хэнтий аймгийн Дэлгэрхаан сумын соёлын төв",
    payer_reg: "6356745",
    payer_name: "Өмгөөллийн Эф Би Эл Си ХХН",
    payment_desc: "Тендерийн төлбөр",
    payment_rel_id: "регистр",
    payment_ref: "ТТТХХК/20240101026/02/01",
    payment_type: "Хураамж",
    payment_rel_name: "Урилгын дугаар",
  },
  {
    ref_num: "0000071",
    tamount: 50000,
    craccount: "10090000000",
    craccountname: "Төрийн үйлчилгээний цахим төлбөр",
    tmean: "ID:520;6356745,Тендерийн төлбөр",
    payee_id: "9073353",
    payee_name: "Хэнтий аймгийн Дэлгэрхаан сумын соёлын төв",
    payer_reg: "6356745",
    payer_name: "Өмгөөллийн Эф Би Эл Си ХХН",
    payment_desc: "Тендерийн төлбөр",
    payment_rel_id: "регистр",
    payment_ref: "ТТТХХК/20240101026/02/01",
    payment_type: "Хураамж",
    payment_rel_name: "Урилгын дугаар",
  },
];

export default function PageClient({
  invoices
}:{
  invoices : EmongoliaInvoice[]
}) {
  const t = useTranslations("transfer");
  const [error, setError] = useState("")
  const [payments,setPayments] = useState(null as Invoice | null)
  const [isIndeterminate, setIndeterminate] = useState(false);
  const [allSelected, setAllSelected] = useState(false);
  const [selected, setSelected] = useState([] as string[]);
  const [fromAccount, setSelectedAcct] = useState(
    undefined as Account | undefined
  );
  const { isOpen, onOpen, onClose } = useDisclosure();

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
  return (
    <div>
      <h1 className="font-bold mb-md">Нэхэмжлэх</h1>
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
            <TableHead>Шилжих дансны банк</TableHead>
            <TableHead>Шилжих дансны дугаар</TableHead>
            <TableHead>Шилжих дансны нэр</TableHead>
            <TableHead>Дүн</TableHead>
            <TableHead>Нэхэмжлэгч</TableHead>
            <TableHead>Шимтгэл</TableHead>
            <TableHead>Утга</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((r) => (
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
              <TableCell>{r.to_bank}</TableCell>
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
            <TableCell className="text-end" colSpan={2}>
              Нийт төлөх:
            </TableCell>
            <TableCell className="text-end">
              <MoneySpan>
                {invoices.reduce(
                  (total, r) =>
                    total + (selected.includes(r.ref_num) ? (r.amount + r.fee) : 0),
                  0
                )}
              </MoneySpan>
            </TableCell>
            <TableCell></TableCell>
            <TableCell></TableCell>
            <TableCell></TableCell>
            <TableCell></TableCell>
            <TableCell></TableCell>
          </TableRow>
        </TableBody>
      </Table>
      <div className="flex flex-row items-center gap-sm">
        <label htmlFor="fromAccount">
          {t("outgoing-account")}
        </label>
        <AccountSelect
          id="fromAccount"
          className="w-96"
          aria-label={t("outgoing-account")}
          onSelectionChange={(accts) => {
            if (accts.length > 0) setSelectedAcct(accts[0]);
            else setSelectedAcct(undefined);
          }}
        />
        <Button
          isDisabled={!fromAccount}
          onPress={() => {
            onOpen();
          }}
          color="primary"
        >
          Төлбөр төлөх
        </Button>
      </div>
      <PaymentModal
        isOpen={isOpen}
        onClose={onClose}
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
      </PaymentModal>
    </div>
  );
}
