"use client";
import React, { ReactNode } from "react";
import { fetchStatements } from "@/actions/statement";
import {
  StatementRequestBody,
  StatementResponse,
  Transaction,
} from "@/lib/data/types";
import { AuthError } from "@/lib/utils";
import { redirect } from "next/navigation";
import TransactionsTable from "./transactions-table";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { processResponse } from "@/lib/utils/client";
import { toast } from "sonner";
import StatementFilter from "./filter";
import StatementSkeleton from "./statement-skeleton";
import {
  Modal,
  ModalHeader,
  ModalContent,
  ModalBody
} from "@nextui-org/react";
import { Button } from "@/components/atom";
import { useDisclosure } from "@nextui-org/react";
import { SubmitButton } from "@/components/atom";
import { RadioGroup } from "@nextui-org/react";
import { subDays, isAfter, isBefore, subMonths } from "date-fns";
import { usePathname, useRouter } from "next/navigation";
import { RangeRadio } from "../../atom/range-radio";
import FilterInput from "../../atom/filter-input";
import { useFormatter } from "next-intl";
import { toNumber } from "@/lib/utils";

type ModifiedStatementResponse = StatementResponse & { groupedData: [] };
const initialValues: StatementRequestBody = {
  account_no: "",
  start_date: new Date(Date.now()).toISOString().substring(0, 10),
  end_date: new Date(Date.now()).toISOString().substring(0, 10),
};
const initialFilterValue = {
  descriptionFilter: "",
  accountFilter: "",
  minAmountFilter: 0,
  maxAmountFilter: 0,
  rangeFilter: ""
};
export default function StatementTable({
  searchParams,
  onFetchedData = () => { },
}: {
  searchParams: StatementRequestBody;
  onFetchedData?: (totalPages: number) => void;
}) {
  const t = useTranslations("statement");
  searchParams = { ...initialValues, ...searchParams };
  const format = useFormatter();
  const [statementList, setStatementList] = useState(
    undefined as ModifiedStatementResponse | undefined
  );
  const [clientSearchParams, setSearchParams] = useState(searchParams);
  const pathname = usePathname();
  const { replace } = useRouter();
  const ranges = [
    { value: "today", label: `${t("filter-range-today")}` },
    { value: "three_days", label: `${t("filter-range-3days")}` },
    { value: "week", label: `${t("filter-range-7days")}` },
    { value: "one_month", label: `${t("filter-range-1month")}` },
    { value: "three_months", label: `${t("filter-range-3months")}`, className: "col-span-2" },
  ];
  const [transactions, setTransactions] = useState([] as Transaction[]);
  useEffect(() => {
    fetchStatements(searchParams)
      .then((rsp) => {
        return Promise.resolve(processResponse(rsp));
      })
      .then((resp: ModifiedStatementResponse) => {
        setStatementList(resp);
        setTransactions(resp.transactions);
      })
      .catch((e) => {
        if (e instanceof Error) {
          toast.error(e.message);
        } else if (e instanceof AuthError) {
          redirect("/login");
        } else if (!!e) {
          toast.error(e as string);
        }
      });
  }, []);

  let filteredTransactions =
    statementList?.transactions || ([] as Transaction[]);

  const handleFilter = (params: StatementRequestBody) => {
    setSearchParams(params);

    //let filteredTransactions = statementList?.transactions || ([] as Transaction[]);
    if (params.type == "expense") {
      filteredTransactions = filteredTransactions.filter(
        (txn) => txn.credit > 0
      );
    } else if (params.type == "income") {
      filteredTransactions = filteredTransactions.filter(
        (txn) => txn.debit > 0
      );
    }
    if (clientSearchParams.type != params.type) {
      setTransactions(filteredTransactions);
    }
  };

  const [filterArray, setFilterArray] = useState(initialFilterValue);
  useEffect(() => {
    //let filteredTransactions = statementList?.transactions || ([] as Transaction[]);
    const params = new URLSearchParams(searchParams);
    if (filterArray.descriptionFilter) {
      filteredTransactions = filteredTransactions.filter(
        (txn) => txn.description == filterArray.descriptionFilter
      );
    }
    if (filterArray.accountFilter) {
      filteredTransactions = filteredTransactions.filter(
        (txn) => txn.tofrom_acc_no == filterArray.accountFilter
      );
    }
    if (filterArray.minAmountFilter != 0) {
      filteredTransactions = filteredTransactions.filter(
        (txn) =>
          txn.debit >= filterArray.minAmountFilter ||
          txn.credit >= filterArray.minAmountFilter
      );
    }
    if (filterArray.maxAmountFilter != 0) {
      filteredTransactions = filteredTransactions.filter(
        (txn) =>
          txn.debit <= filterArray.maxAmountFilter ||
          txn.credit <= filterArray.maxAmountFilter
      );
    }
    if (filterArray.rangeFilter != "") {
      let newStartDate = null;
      let newEndDate = new Date(Date.now());
      if (searchParams.start_date)
        newStartDate = new Date(searchParams.start_date);
      else {
        newStartDate = new Date(Date.now());
      }

      if (searchParams.end_date)
        newEndDate = new Date(searchParams.end_date);

      switch (filterArray.rangeFilter) {
        default:
        case "today":
          newStartDate = new Date(Date.now()).setHours(0, 0, 0, 0);
          break;
        case "three_days":
          newStartDate = subDays(Date.now(), 3).setHours(0, 0, 0, 0);
          break;
        case "week":
          newStartDate = subDays(Date.now(), 7).setHours(0, 0, 0, 0);
          break;
        case "one_month":
          newStartDate = subMonths(Date.now(), 1).setHours(0, 0, 0, 0);
          break;
        case "three_months":
          newStartDate = subMonths(Date.now(), 3).setHours(0, 0, 0, 0);
          break;
      }

      filteredTransactions = filteredTransactions.filter(
        (txn) => isAfter(txn.date, newStartDate) && newEndDate
      );

      /**
       * @todo count 00:00:00 in consideration
       */
      if (isBefore(newStartDate, `${searchParams.start_date}`) || isAfter(newEndDate, `${searchParams.end_date}`)) {
        replace(`${pathname}?${params.toString()}`);
      }

    }
    setTransactions(filteredTransactions);
  }, [filterArray]);

  const handleSubmit = (formData: FormData) => {
    const temp_descriptionFilter = formData.get("description") as string;
    const temp_minAmountFilter = (formData.get("min_amount") || 0) as number;
    const temp_maxAmountFilter = (formData.get("max_amount") || 0) as number;
    const temp_accountFilter = formData.get("account") as string;
    setFilterArray({
      descriptionFilter: temp_descriptionFilter,
      accountFilter: temp_accountFilter,
      minAmountFilter: temp_minAmountFilter,
      maxAmountFilter: temp_maxAmountFilter,
      rangeFilter: selected,
    });
  };
  const handleClear = () => {
    setFilterArray(initialFilterValue);
    setSelected("")
  };
  const [selected, setSelected] = useState("");
  const handleRangeChange = (value: any) => {
    setSelected(value);
    setFilterArray((prev) => ({
      ...prev,
      rangeFilter: value,
    }));
  };
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  return (
    <>
      <StatementFilter
        searchParams={clientSearchParams}
        onFilter={handleFilter}
      />
      <div>
        <Button onPress={onOpen}>filter</Button>
        <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="xs">
          <ModalContent>
            {(onClose) => (
              <>
                <ModalHeader className="justify-center">
                  <span className="text-primary-400 text-xl">
                    {t("filter-noun")}
                  </span>
                </ModalHeader>
                <ModalBody>
                  <form action={handleSubmit}>
                    <div className="flex flex-col gap-md">
                      <RadioGroup classNames={{ wrapper: "grid grid-cols-2 gap-3 pb-2" }} value={selected} onValueChange={handleRangeChange}>
                        {
                          ranges.map(({ value, label, className }) => (
                            <RangeRadio key={value} value={value} className={className}>
                              {label}
                            </RangeRadio>
                          ))
                        }
                      </RadioGroup>
                      <Container>
                        <Label>
                          {t("filter-account")}
                        </Label>
                        <FilterInput
                          change={filterArray.accountFilter !== initialFilterValue.accountFilter}
                          name="account"
                          placeholder="ex. 8001008888"
                          value={filterArray.accountFilter}
                          onChange={(e) =>
                            setFilterArray({
                              ...filterArray,
                              accountFilter: e.target.value,
                            })
                          }
                        />
                      </Container>
                      <Container>
                        <Label>
                          {t("filter-amount")}
                        </Label>
                        <div className="flex flex-row gap-md w-full">
                          <Container_Amount label={t('filter-min-amount')}>
                            <FilterInput
                              change={filterArray.minAmountFilter !== initialFilterValue.minAmountFilter}
                              name="min_amount"
                              placeholder="10.00"
                              value={format.number(filterArray.minAmountFilter, { maximumFractionDigits: 2 })}
                              onChange={(e) =>{
                                var numericValue = toNumber(e.target.value);
                                if (!isNaN(numericValue)) {
                                  setFilterArray({
                                    ...filterArray,
                                    minAmountFilter: numericValue,
                                  });
                                }
                              }}
                            />
                          </Container_Amount>
                          <Container_Amount label={t('filter-max-amount')}>
                            <FilterInput
                              change={filterArray.maxAmountFilter !== initialFilterValue.maxAmountFilter}
                              name="max_amount"
                              placeholder="000000000"
                              value={format.number(filterArray.maxAmountFilter, { maximumFractionDigits: 2 })}
                              onChange={(e) =>{
                                var numericValue = toNumber(e.target.value);
                                numericValue = !isNaN(numericValue) ? numericValue : filterArray.maxAmountFilter
                                setFilterArray({
                                  ...filterArray,
                                  maxAmountFilter: numericValue,
                                });
                              }}
                            />
                          </Container_Amount>
                        </div>
                      </Container>
                      <Container>
                        <Label>
                          {t("filter-description")}
                        </Label>
                        <FilterInput
                          change={filterArray.descriptionFilter !== initialFilterValue.descriptionFilter}
                          name="description"
                          placeholder="test"
                          value={filterArray.descriptionFilter}
                          onChange={(e) =>
                            setFilterArray({
                              ...filterArray,
                              descriptionFilter: e.target.value,
                            })
                          }
                        />
                      </Container>
                      <div className="flex justify-between py-md">
                        <Button onClick={handleClear}>{t("filter-clear")}</Button>
                        <SubmitButton onPress={() => { onClose() }} color="primary">{t("filter")}</SubmitButton>
                      </div>
                    </div>
                  </form>
                </ModalBody>
              </>
            )}
          </ModalContent>
        </Modal>
      </div>
      <div className="min-h-32 flex w-fit shrink-0 border rounded border-content3 mt-sm whitespace-nowrap overflow-x-auto">
        {!statementList && <StatementSkeleton />}
        {statementList && (
          <TransactionsTable
            filtered={clientSearchParams.type != "all"}
            transactionsResponse={statementList}
            transactions={transactions}
            className="min-w-[65.625rem] w-full"
          />
        )}
      </div>
    </>
  );
}


function Label({ children }: { children: ReactNode }) {
  return <span className="font-semibold text-md">{children}</span>
}
function Container({ children }: { children: ReactNode }) {
  return <div className="flex flex-col items-center gap-xs py-xs">{children}</div>
}
function Container_Amount({ children,label }: { children: ReactNode,label:string }) {
  return <div className="flex flex-1 flex-col gap-xs">{children}<span className="text-center text-sm text-content6">{label}</span></div>
}


