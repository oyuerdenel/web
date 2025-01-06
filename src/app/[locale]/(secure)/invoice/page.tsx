"use client";
import { fetchInvoices } from "@/actions/smartpayment";
import MoneySpan from "@/components/atom/money-span";
import withCutString from "@/components/atom/with-cut-string";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { StateInvoice } from "@/lib/data/types";
import { Invoice } from "@/lib/smartpayment/types";
import { Button, Checkbox } from "@nextui-org/react";
import { forwardRef, useEffect, useState } from "react";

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

const ShortenedSpan = withCutString(forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>((props, ref) => {
  return <span ref={ref} {...props} />;
}));

export default function Page({}) {
  const [isIndeterminate, setIndeterminate] = useState(false);
  const [allSelected, setAllSelected] = useState(false);
  const [selected, setSelected] = useState([] as string[]);
  const [data, setData] = useState([] as any[]);

  useEffect(() => {
    fetchInvoices()
      .then((rsp) => {
        setData(rsp as Invoice[]);
      })
      .catch((e) => {
        console.log("error: ", e);
      });
  }, []);

  const handleCheck = (r: StateInvoice, val: boolean) => {
    if (val) {
      setSelected([...selected, r.ref_num]);
    } else {
      setSelected(selected.filter((ref) => ref != r.ref_num));
    }
  };

  const handelAllCheck = (val: boolean) => {
    // setAllSelected(val);
    if (val) {
      setSelected(data.map((r) => r.ref_num));
    } else {
      setSelected([]);
    }
  };

  useEffect(() => {
    if (selected.length == data.length) {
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
    <div className="">
      <h1 className="font-bold mb-md">Нэхэмжлэх</h1>
      <div className="min-h-32 flex shrink-0 border rounded border-content3 mt-sm whitespace-nowrap overflow-x-scroll sticky left-0">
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
              <TableHead>Шилжих данс</TableHead>
              <TableHead>Шилжих дансны нэр</TableHead>
              <TableHead>Дүн</TableHead>
              <TableHead>Гүйлгээний агуулга</TableHead>
              <TableHead>Нэхэмжлэгч регистр</TableHead>
              <TableHead>Нэхэмжлэгч</TableHead>
              <TableHead>Утга</TableHead>
              <TableHead>Төлбөрийн код</TableHead>
              <TableHead>Бараа/бүтээгдэхүүн</TableHead>
              <TableHead>Төрөл</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((r) => (
              <TableRow key={`ref_${r.ref_num}`}>
                <TableCell>
                  <Checkbox
                    isSelected={selected.includes(r.ref_num)}
                    onValueChange={(val) => {
                      handleCheck(r, val);
                    }}
                  />
                </TableCell>
                <TableCell><ShortenedSpan maxLength={15}>{r.ref_num}</ShortenedSpan></TableCell>
                <TableCell><ShortenedSpan maxLength={15}>{r.craccount}</ShortenedSpan></TableCell>
                <TableCell><ShortenedSpan maxLength={30}>{r.craccountname}</ShortenedSpan></TableCell>
                <TableCell className="text-end">
                  <MoneySpan>{r.tamount}</MoneySpan>
                </TableCell>
                <TableCell><ShortenedSpan maxLength={10}>{r.tmean}</ShortenedSpan></TableCell>
                <TableCell><ShortenedSpan maxLength={10}>{r.payer_reg}</ShortenedSpan></TableCell>
                <TableCell><ShortenedSpan maxLength={25}>{r.payee_name}</ShortenedSpan></TableCell>
                <TableCell><ShortenedSpan maxLength={50}>{r.payment_desc}</ShortenedSpan></TableCell>
                <TableCell><ShortenedSpan maxLength={12}>{r.payment_ref}</ShortenedSpan></TableCell>
                <TableCell><ShortenedSpan maxLength={25}>{r.payment_rel_name}</ShortenedSpan></TableCell>
                <TableCell><ShortenedSpan maxLength={15}>{r.payment_type}</ShortenedSpan></TableCell>
              </TableRow>
            ))}
            <TableRow>
              <TableCell></TableCell>
              <TableCell></TableCell>
              <TableCell className="text-end" colSpan={2}>
                Нийт төлөх:{" "}
              </TableCell>
              <TableCell className="text-end">
                <MoneySpan>
                  {data.reduce(
                    (total, r) =>
                      total + (selected.includes(r.ref_num) ? r.tamount : 0),
                    0
                  )}
                </MoneySpan>
              </TableCell>
              <TableCell></TableCell>
              <TableCell></TableCell>
              <TableCell></TableCell>
              <TableCell></TableCell>
              <TableCell></TableCell>
              <TableCell></TableCell>
              <TableCell></TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
      <Button>Төлбөр төлөх</Button>
    </div>
  );
}
