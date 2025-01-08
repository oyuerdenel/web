"use client";
import { requestPaymentTransfers, requestTransferOtp } from "@/actions/invoice";
import { fetchInvoices } from "@/actions/smartpayment";
import MoneySpan from "@/components/atom/money-span";
import withCutString from "@/components/atom/with-cut-string";
import { useAuth } from "@/components/context/auth";
import ConfirmOtp from "@/components/page/invoice/confirm-otp";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Account, StateInvoice } from "@/lib/data/types";
import { Invoice } from "@/lib/smartpayment/types";
import { AuthError } from "@/lib/utils";
import { processResponse } from "@/lib/utils/client";
import { Button, Checkbox } from "@nextui-org/react";
import { redirect, useRouter } from "next/navigation";
import { forwardRef, useEffect, useState } from "react";
import { AccountSelect } from "../transfer";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useCookies } from "react-cookie";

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

const ShortenedSpan = withCutString(
  forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
    (props, ref) => {
      return <span ref={ref} {...props} />;
    }
  )
);

export default function Main({}) {
  const t = useTranslations("transfer");
  const [isIndeterminate, setIndeterminate] = useState(false);
  const [allSelected, setAllSelected] = useState(false);
  const [selected, setSelected] = useState([] as string[]);
  const [data, setData] = useState([] as any[]);
  const [confirmVisible, setVisible] = useState(false);
  const [total, setTotal] = useState(0);
  const [otpMessage, setOtpMessage] = useState("");
  const [isRequestingOtp, setRequestingOtp] = useState(false);
  const [selectedAcct, setSelectedAcct] = useState(
    undefined as Account | undefined
  );

  const [cookies] = useCookies(["isCorporate", "roles"]);
  const { onOpenAuthRequiredModal } = useAuth();

  useEffect(() => {
    fetchInvoices()
      .then((rsp) => {
        setData(rsp as Invoice[]);
      })
      .catch((e) => {
        // console.log("error: ", e);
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

    setTotal(
      data.reduce(
        (total, r) => total + (selected.includes(r.ref_num) ? r.tamount : 0),
        0
      )
    );
  }, [selected]);

  const handlePayment = () => {
    setOtpMessage("");
    setRequestingOtp(true);
    requestTransferOtp(total)
      .then((rsp) => Promise.resolve(processResponse(rsp)))
      .then((message: string) => {
        setOtpMessage(message);
        setVisible(true);
      })
      .catch((e) => {
        setVisible(false);
        // console.log(e);
        if (e instanceof AuthError) {
          onOpenAuthRequiredModal("/invoice");
        } else if (e instanceof Error) {
          toast.error(e.message);
        } else if (!!e) {
          toast.error(e as string);
        }
      })
      .finally(() => {
        setRequestingOtp(false);
      });
  };

  const handleOtpSubmit = (otp: string) => {
    if (selectedAcct) {
      setRequestingOtp(true);
      requestPaymentTransfers(otp, selectedAcct, selected)
        .then((rsp) => Promise.resolve(processResponse(rsp)))
        .then(({ message }: { message: string }) => {
          setVisible(false);
          toast.success(message);
        })
        .catch((e) => {
          setVisible(false);
          // console.log("requestPaymentTransfers error: ", e);
          if (e instanceof AuthError) {
            onOpenAuthRequiredModal("/invoice");
          } else if (e instanceof Error) {
            toast.error(e.message);
          } else if (!!e) {
            toast.error(e as string);
          }
        })
        .finally(() => {
          setRequestingOtp(false);
        });
    }
  };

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
                    aria-label={`${r.ref_num} select`}
                    isSelected={selected.includes(r.ref_num)}
                    onValueChange={(val) => {
                      handleCheck(r, val);
                    }}
                  />
                </TableCell>
                <TableCell>
                  <ShortenedSpan maxLength={15}>{r.ref_num}</ShortenedSpan>
                </TableCell>
                <TableCell>
                  <ShortenedSpan maxLength={15}>{r.craccount}</ShortenedSpan>
                </TableCell>
                <TableCell>
                  <ShortenedSpan maxLength={30}>
                    {r.craccountname}
                  </ShortenedSpan>
                </TableCell>
                <TableCell className="text-end">
                  <MoneySpan>{r.tamount}</MoneySpan>
                </TableCell>
                <TableCell>
                  <ShortenedSpan maxLength={10}>{r.tmean}</ShortenedSpan>
                </TableCell>
                <TableCell>
                  <ShortenedSpan maxLength={10}>{r.payer_reg}</ShortenedSpan>
                </TableCell>
                <TableCell>
                  <ShortenedSpan maxLength={25}>{r.payee_name}</ShortenedSpan>
                </TableCell>
                <TableCell>
                  <ShortenedSpan maxLength={50}>{r.payment_desc}</ShortenedSpan>
                </TableCell>
                <TableCell>
                  <ShortenedSpan maxLength={12}>{r.payment_ref}</ShortenedSpan>
                </TableCell>
                <TableCell>
                  <ShortenedSpan maxLength={25}>
                    {r.payment_rel_name}
                  </ShortenedSpan>
                </TableCell>
                <TableCell>
                  <ShortenedSpan maxLength={15}>{r.payment_type}</ShortenedSpan>
                </TableCell>
              </TableRow>
            ))}
            <TableRow>
              <TableCell></TableCell>
              <TableCell></TableCell>
              <TableCell className="text-end" colSpan={2}>
                Нийт төлөх:{" "}
              </TableCell>
              <TableCell className="text-end">
                <MoneySpan>{total}</MoneySpan>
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
      <h2 className="uppercase">{t("outgoing-account")}</h2>
      <div className="flex flex-row gap-sm max-w-80">
        <AccountSelect
          onSelectionChange={(acct: Account[]) => {
            if (acct.length > 0) {
              setSelectedAcct(acct[0]);
            } else {
              setSelectedAcct(undefined);
            }
          }}
        />
      </div>
      <ConfirmOtp
        visible={confirmVisible}
        onClose={() => {
          setVisible(false);
        }}
        onSubmit={handleOtpSubmit}
        otpMessage={otpMessage}
        loading={isRequestingOtp}
        isCorporate={cookies.isCorporate}
      >
        Нийт төлөх:{" "}
        <MoneySpan className="text-lg font-semibold">{total}</MoneySpan>
      </ConfirmOtp>
      <Button
        onPress={handlePayment}
        isDisabled={!selectedAcct}
        isLoading={isRequestingOtp}
      >
        Төлбөр төлөх
      </Button>
    </div>
  );
}
