"use client";
import { usePathname, useRouter } from "next/navigation";
import { Input, SubmitButton } from "@/components/atom";
import { StatementRequestBody } from "@/lib/data/types";
import { useTranslations } from "next-intl";
import * as React from "react";
import { formatDate } from "date-fns";

import { Calendar } from "@/components/ui/calendar";
import { useLocale } from "next-intl";
import { mn, enUS } from "date-fns/locale";
import { AccountSelect } from "../transfer";
import { LuCalendarDays } from "react-icons/lu";
import { TiArrowRight } from "react-icons/ti";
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
} from "@nextui-org/react";
import ExcelButton from "./excel-button";
import PdfButton from "./pdf-button";
import { Key, useState } from "react";

export default function StatementFilter({
  searchParams,
  onFilter = (searchParams: StatementRequestBody) => {},
}: {
  searchParams: StatementRequestBody;
  onFilter?: (searchParams: StatementRequestBody) => void;
}) {
  const pathname = usePathname();
  const { replace } = useRouter();
  const current_locale = useLocale();
  const [editedSearchParams, setSearchParams] = useState(searchParams);
  const formRef = React.useRef<HTMLFormElement | null>(null);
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

  const handleFilterByType = (type: Key) => {
    setSearchParams({ ...editedSearchParams, type: type as string });
    const params = new URLSearchParams({
      ...editedSearchParams,
      type: type as string,
    } as {
      [key: string]: any;
    });
    onFilter({ ...editedSearchParams, type: type as string });
  };

  return (
    <>
      <form
        onSubmit={handleSearch}
        className="flex flex-col sm:flex-row gap-2 items-start sm:items-end my-4"
        ref={formRef}
      >
        <AccountSelect
          label={t("account")}
          useFilter={false}
          isRequired
          name="account_no"
          defaultAccount={searchParams?.account_no?.toString()}
          className="w-[16rem]"
        />
        <div className="flex flex-row gap-2 sm:items-end">
          <div className="flex flex-col gap-1">
            <div className="text-sm">{t("date")}</div>
            <Button color="default" onPress={onOpen}>
              <DisplayDate
                fromDate={value?.from || undefined}
                toDate={value?.to || undefined}
              />
            </Button>
          </div>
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
                    <div className="self-end">
                      <input
                        hidden
                        value={
                          value?.from
                            ? formatDate(value?.from, "yyyy-MM-dd")
                            : ""
                        }
                        name="start_date"
                        readOnly
                      />
                      <input
                        hidden
                        value={
                          value?.to ? formatDate(value?.to, "yyyy-MM-dd") : ""
                        }
                        name="end_date"
                        readOnly
                      />
                    </div>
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
            value={formatDate(value?.from, "yyyy-MM-dd")}
            name="start_date"
          />
          <input
            hidden
            readOnly
            value={formatDate(value?.to, "yyyy-MM-dd")}
            name="end_date"
          />
          <SubmitButton type="submit">{t("filter")}</SubmitButton>
        </div>
      </form>

      <div className="flex flex-row gap-1">
        <Tabs
          aria-label="Options"
          selectedKey={editedSearchParams.type}
          onSelectionChange={handleFilterByType}
        >
          <Tab key={"all"} title={t("all")} />
          <Tab key={"income"} title={t("income")} />
          <Tab key={"expense"} title={t("expense")} />
        </Tabs>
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
      </div>
    </>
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
    <div className="flex flex-row gap-2 items-center">
      <div className="flex flex-col">
        <span>{formatDate(fromDate, "yyyy-MM-dd")}</span>
        <span className="text-sm text-content6">{t("start-date")}</span>
      </div>
      <TiArrowRight size={15} />
      <div className="flex flex-col">
        <span>{formatDate(toDate, "yyyy-MM-dd")}</span>
        <span className="text-sm text-content6">{t("end-date")}</span>
      </div>
      <LuCalendarDays size={15} />
    </div>
  );
}
