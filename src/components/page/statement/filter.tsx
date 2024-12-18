
"use client";
import { usePathname, useRouter } from "next/navigation";
import { Input, SubmitButton } from "@/components/atom";
import { StatementRequestBody, Transaction } from "@/lib/data/types";
import { useTranslations } from "next-intl";
import PrintButton from "./print-button";
import * as React from "react";
import {
  format,
  formatDate,
  isAfter,
  isBefore,
  subDays,
  subMonths,
} from "date-fns";

import { Calendar } from "@/components/ui/calendar";
import { useLocale } from "next-intl";
import { mn, enUS } from "date-fns/locale";
import { AccountSelect } from "../transfer";
import { LuCalendarDays, LuMoveRight, LuCalendarClock, LuArrowUpDown, LuArrowDownToLine, LuArrowUpToLine } from "react-icons/lu";
import { TiArrowRight } from "react-icons/ti";
import { CiFilter,  } from "react-icons/ci";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  useDisclosure,
  Tabs,
  Tab,
  Chip,
} from "@nextui-org/react";
import ExcelButton from "./excel-button";
import PdfButton from "./pdf-button";
import { Key, useState } from "react";
import FilterModal, { FilterType } from "./filter-modal";
import { urlSearchParamsToObject } from "@/lib/utils";
import Separator from "@/components/atom/separator";

export default function StatementFilter({
  searchParams,
  onFilter = (searchParams: StatementRequestBody) => {},
}: {
  searchParams: StatementRequestBody;
  onFilter?: (
    searchParams: StatementRequestBody,
    filters?: ((txns: Transaction[]) => Transaction[])[]
  ) => void;
}) {
  const pathname = usePathname();
  const { replace } = useRouter();
  const current_locale = useLocale();
  const [editedSearchParams, setSearchParams] = useState(searchParams);
  const formRef = React.useRef<HTMLFormElement | null>(null);
  const [filters, setFilters] = useState(
    [] as ((txns: Transaction[]) => Transaction[])[]
  );
  var locales = mn;

  if (current_locale == "mn") {
    locales = mn;
  } else {
    locales = enUS;
  }

  const t = useTranslations("statement");

  const [value, setValue] = React.useState({
    from: new Date(editedSearchParams?.start_date || Date.now()),
    to: new Date(editedSearchParams?.end_date || Date.now()),
  });
  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    doSearch(e.target as HTMLFormElement);
    // onChange(params)
    return false;
  }

  function doSearch(form: HTMLFormElement) {
    const formData = new FormData(form);
    const params = new URLSearchParams(editedSearchParams);
    if (
      formData.get("account_no") != params.get("account_no") ||
      formData.get("start_date") != params.get("start_date") ||
      formData.get("end_date") != params.get("end_date")
    ) {
      params.set("account_no", formData.get("account_no")?.toString() || "");
      params.set("start_date", formData.get("start_date")?.toString() || "");
      params.set("end_date", formData.get("end_date")?.toString() || "");
    }
    params.delete("total_page");
    params.delete("page");

    replace(`${pathname}?${params.toString()}`);
  }

  const onDateChanged = (settablevalue: any) => {
    if (
      !!settablevalue &&
      settablevalue.to === undefined &&
      !!settablevalue.from
    ) {
      var newValue = { from: settablevalue.from, to: settablevalue.from };
      setValue(newValue);
      return;
    }
    setValue(settablevalue);
  };

  const handleModalClose = () => {
    onClose();
  };

  const handleOpenChange = React.useCallback((isOpen: boolean) => {
    if (formRef.current && !isOpen) {
      doSearch(formRef.current);
    }
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { isOpen, onOpen, onClose } = useDisclosure();
  const {
    isOpen: isOpenFilter,
    onOpenChange: onOpenChangeFilter,
    onOpen: onOpenFilter,
  } = useDisclosure();

  const handleFilterModalChange = (filter: FilterType) => {
    const params = new URLSearchParams(editedSearchParams);
    const filters = [];

    if (filter.description) {
      params.set("description", filter.description);
      filters.push((txns: Transaction[]) =>
        txns.filter((txn) => txn.description == filter.description)
      );
    } else {
      params.delete("description");
    }
    if (filter.account) {
      params.set("account", filter.account);
      filters.push((txns: Transaction[]) =>
        txns.filter((txn) => txn.tofrom_acc_no == filter.account)
      );
    } else {
      params.delete("account");
    }
    if (filter.minAmount != 0) {
      params.set("minAmount", filter.minAmount.toString());
      filters.push((txns: Transaction[]) =>
        txns.filter(
          (txn) =>
            txn.debit >= filter.minAmount || txn.credit >= filter.minAmount
        )
      );
    } else {
      params.delete("minAmount");
    }
    if (filter.maxAmount != 0) {
      params.set("maxAmount", filter.maxAmount.toString());
      filters.push((txns: Transaction[]) =>
        txns.filter(
          (txn) =>
            (txn.debit <= filter.maxAmount && txn.credit === 0) ||
            (txn.credit <= filter.maxAmount && txn.debit === 0)
        )
      );
    } else {
      params.delete("maxAmount");
    }
    if (filter.range != "") {
      let newStartDate = null;
      let newEndDate = new Date(Date.now());
      if (searchParams.start_date)
        newStartDate = new Date(searchParams.start_date);
      else {
        newStartDate = new Date(Date.now());
      }

      switch (filter.range) {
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

      filters.push((txns: Transaction[]) =>
        txns.filter((txn) => isAfter(txn.date, newStartDate) && newEndDate)
      );

      if (
        isBefore(newStartDate, `${searchParams.start_date}`) ||
        isAfter(newEndDate.setHours(0, 0, 0, 0), `${searchParams.end_date}`)
      ) {
        params.set("start_date", format(newStartDate, "yyyy-MM-dd"));
        params.set("end_date", format(newEndDate, "yyyy-MM-dd"));
        replace(`${pathname}?${params.toString()}`);
        return;
      }
    }
    setFilters(filters);
    setSearchParams({
      ...urlSearchParamsToObject(params),
      account_no: searchParams.account_no,
    });
    onFilter(
      {
        ...urlSearchParamsToObject(params),
        account_no: searchParams.account_no,
      },
      filters
    );
  };

  const handleFilterByType = (type: Key) => {
    setSearchParams({ ...editedSearchParams, type: type as string });
    const params = new URLSearchParams({
      ...editedSearchParams,
      type: type as string,
    } as {
      [key: string]: any;
    });
    onFilter({ ...editedSearchParams, type: type as string }, filters);
  };

  return (
    <div className="space-y-md">
      <span className="font-bold ml-xxs">{t("statement")}</span>
      <form
        onSubmit={handleSearch}
        className="flex flex-col sm:flex-row items-start gap-lg sm:items-end"
        ref={formRef}
      >
        <AccountSelect
          aria-label={t("account")}
          useFilter={false}
          isRequired
          name="account_no"
          defaultAccount={searchParams?.account_no?.toString()}
          className="w-[22rem]"
        />
        <div className="flex flex-row sm:items-end gap-lg">
          <Button onPress={onOpen} className="bg-content2 p-0">
            <DisplayDate
              fromDate={value?.from || undefined}
              toDate={value?.to || undefined}
            />
          </Button>
          <Modal
            isOpen={isOpen}
            onClose={handleModalClose}
            onOpenChange={handleOpenChange}
            size="xl"
            hideCloseButton
            placement="top"
          >
            <ModalContent>
              {(onClose) => (
                <>
                  <ModalHeader className="flex flex-col gap-1">
                    {t("select-daterange")}
                  </ModalHeader>
                  <ModalBody>
                    <Calendar
                      locale={locales}
                      mode="range"
                      selected={value}
                      numberOfMonths={2}
                      disabled={(date) => date > new Date(Date.now())}
                      modifiersStyles={{ disabled: { color: "grey" } }}
                      defaultMonth={value?.from}
                      initialFocus
                      onSelect={onDateChanged}
                    />
                  </ModalBody>
                  <ModalFooter>
                    <Button onPress={onClose} type="submit">
                      {t("filter")}
                    </Button>
                  </ModalFooter>
                </>
              )}
            </ModalContent>
          </Modal>
          <input
            hidden
            readOnly
            value={value?.from ? formatDate(value.from, "yyyy-MM-dd") : ""}
            name="start_date"
          />
          <input
            hidden
            readOnly
            value={value?.to ? formatDate(value.to, "yyyy-MM-dd") : ""}
            name="end_date"
          />
          <Button onPress={onOpenFilter} isIconOnly className="bg-content2 w-xlm h-xlm border border-content3">
            <CiFilter className="text-content6" size={"1.5rem"}/>
          </Button>
          <FilterModal
            isOpen={isOpenFilter}
            onOpenChange={onOpenChangeFilter}
            searchParams={searchParams}
            onFilterChange={handleFilterModalChange}
          />
          <SubmitButton type="submit">{t("filter")}</SubmitButton>
        </div>
      </form>
      <Separator/>
      <div className="flex flex-row justify-between items-center">
        <Tabs
          aria-label="Options"
          selectedKey={editedSearchParams.type}
          onSelectionChange={handleFilterByType}
          classNames={
          { 
            tabList:"p-sm",
            cursor:"bg-content6", //!!!couldnt find neutral200 color
            tabContent:"group-data-[selected=true]:text-primary-foreground font-semibold text-foreground",
            tab: "group-hover:bg-primary-foreground hover:bg-primary-foreground"
          }}
        >
          <Tab 
            className="m-0"
            key={"all"}
            title={
              <div className="flex flex-row items-center justify-center space-x-sm">
                <LuArrowUpDown size={"1.25rem"}/>
                <span>{t("all")}</span>
              </div>
            }
          /> 
          <Tab key={"income"} 
            title={
              <div className="flex flex-row items-center justify-center  space-x-sm">
                <LuArrowDownToLine size={"1.25rem"}/>
                <span>{t("income")}</span>
              </div>
            }
          />
          <Tab 
            key={"expense"}
            title={
              <div className="flex flex-row items-center justify-center space-x-sm">
                <LuArrowUpToLine size={"1.25rem"}/>
                <span>{t("expense")}</span>
              </div>
            }
          />
        </Tabs>
        <div className="space-x-sm">
          <ExcelButton
            products={"Bogdbank"}
            productExports={"sheet"}
            searchParams={editedSearchParams}
          />
          <PdfButton
            products={"Bogdbank"}
            productExports={"sheet"}
            searchParams={editedSearchParams}
          />
          <PrintButton
            products={"Bogdbank"}
            productExports={"sheet"}
            searchParams={editedSearchParams}
          />
        </div>
      </div>
    </div>
  );
}

function DisplayDate({
  fromDate = new Date(Date.now()),
  toDate = new Date(Date.now()),
}: {
  fromDate?: Date;
  toDate?: Date;
}) {
  const t = useTranslations("statement");

  return (
    <div className="flex flex-row gap-sm items-center p-sm">
      <div className="flex flex-col mx-xs">
        <span className="font-semibold">{formatDate(fromDate, "yyyy-MM-dd")}</span>
        <span className="text-sm text-content6">{t("start-date")}</span>
      </div>
      <LuMoveRight size="1rem" strokeWidth={1} className="text-content6"/>
      <div className="flex flex-col mx-xs">
        <span className="font-semibold">{formatDate(toDate, "yyyy-MM-dd")}</span>
        <span className="text-sm text-content6">{t("end-date")}</span>
      </div>
      <LuCalendarClock size="1.25rem" strokeWidth={1} className="ml-ssm text-content6"/>
    </div>
  );
}

