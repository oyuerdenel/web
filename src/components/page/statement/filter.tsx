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
} from "@nextui-org/react";

export default function StatementFilter({
  searchParams,
}: {
  searchParams?: StatementRequestBody;
}) {
  const pathname = usePathname();
  const { replace } = useRouter();
  const current_locale = useLocale();
  const formRef = React.useRef<HTMLFormElement | null>(null);
  var locales = mn;

  if (current_locale == "mn") {
    locales = mn;
  } else {
    locales = enUS;
  }

  const t = useTranslations("statement");

  const [value, setValue] = React.useState({
    from: new Date(searchParams?.start_date || Date.now()),
    to: new Date(searchParams?.end_date || Date.now()),
  });
  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    doSearch(e.target as HTMLFormElement);
    // onChange(params)
    return false;
  }

  function doSearch(form: HTMLFormElement) {
    const formData = new FormData(form);
    const params = new URLSearchParams(searchParams);
    if (
      formData.get("account_no") != params.get("account_no") ||
      formData.get("start_date") != params.get("start_date") ||
      formData.get("end_date") != params.get("end_date") ||
      formData.get("page_size") != params.get("page_size")
    ) {
      params.set("account_no", formData.get("account_no")?.toString() || "");
      params.set("start_date", formData.get("start_date")?.toString() || "");
      params.set("end_date", formData.get("end_date")?.toString() || "");
      params.set("page_size", formData.get("page_size")?.toString() || "");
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

  return (
    <form
      onSubmit={handleSearch}
      className="flex flex-row space-x-10 items-end my-4"
      ref={formRef}
    >
      <AccountSelect
        label={t("account")}
        useFilter={false}
        isRequired
        name="account_no"
        defaultAccount={searchParams?.account_no?.toString()}
      />
      <div className="flex relative">
        <div className="text-xs absolute -top-[25px]">{t("date")}</div>
        <Button color="default" onPress={onOpen}>
          {formatDate(value?.from || new Date(Date.now()), "yyyy-MM-dd")}{" "}
          <TiArrowRight size={15} />{" "}
          {formatDate(value?.to || new Date(Date.now()), "yyyy-MM-dd")}
          <LuCalendarDays size={15} />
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
                  <div className="self-end">
                    <input
                      hidden
                      defaultValue={searchParams?.page_size}
                      name="page_size"
                    />
                    <input
                      hidden
                      value={
                        value?.from ? formatDate(value?.from, "yyyy-MM-dd") : ""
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
          defaultValue={searchParams?.page_size}
          name="page_size"
        />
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
  );
}
