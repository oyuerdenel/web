"use client";
import { usePathname, useRouter } from "next/navigation";
import { Input, SubmitButton } from "@/components/atom";
import { StatementRequestBody } from "@/lib/data/types";
import { useState } from "react";
import * as React from "react";
import { formatDate } from "date-fns";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  Button,
} from "@nextui-org/react";
import { Calendar } from "@/components/ui/calendar";
import { useLocale } from "next-intl";
import { mn, enUS } from "date-fns/locale";
import { Account } from "@/lib/data/types";
import { AccountSelect } from "../transfer";
import { FiCheckCircle } from "react-icons/fi";
import { LuCalendarDays } from "react-icons/lu";
import { TiArrowRight } from "react-icons/ti";
export default function StatementFilter({
  searchParams,
}: {
  searchParams?: StatementRequestBody;
}) {
  const pathname = usePathname();
  const { replace } = useRouter();
  const current_locale = useLocale();
  var locales = mn;

  if (current_locale == "mn") {
    locales = mn;
  } else {
    locales = enUS;
  }

  const [value, setValue] = React.useState({
    from: new Date(searchParams?.start_date || Date.now()),
    to: new Date(searchParams?.end_date || Date.now()),
  });
  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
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
      console.log("params", params.toString());
    }
    params.delete("total_page");
    params.delete("page");
    console.log("value.from", formatDate(value?.from, "yyyy-MM-dd"));
    console.log("value.to", formatDate(value?.to, "yyyy-MM-dd"));

    replace(`${pathname}?${params.toString()}`);
    // onChange(params)
    return false;
  }
  const onDateChanged = (value: any) => {
    console.log("new value", value);

    setValue(value);
  };

  const [selectedAcct, setSelectedAcct] = useState(
    undefined as Account | undefined
  );
  return (
    <form
      onSubmit={handleSearch}
      className="flex flex-row space-x-10 items-end m-4"
    >
      <AccountSelect
        label={"Данс"}
        useFilter={false}
        isRequired
        name="account_no"
        defaultAccount={searchParams?.account_no?.toString()}
        onSelectionChange={(accts) => {
          setSelectedAcct(accts[0]);
        }}
      />
      <div className="flex relative">
        <div className="text-xs absolute -top-[25px]">Огноо</div>
        <Popover placement="top" showArrow>
          <PopoverTrigger className="">
            <Button color="default">
              {formatDate(value?.from || new Date(Date.now()), "yyyy-MM-dd")}{" "}
              <TiArrowRight size={15} />{" "}
              {formatDate(value?.to || new Date(Date.now()), "yyyy-MM-dd")}
              <LuCalendarDays size={15} />
            </Button>
          </PopoverTrigger>
          <PopoverContent>
            <Calendar
              locale={locales}
              mode="range"
              selected={value}
              onSelect={onDateChanged}
              numberOfMonths={2}
              disabled={(date) => date > new Date(Date.now())}
              modifiersStyles={{ disabled: { color: "grey" } }}
              defaultMonth={new Date(Date.now())}
            />
          </PopoverContent>
        </Popover>
      </div>
      <div className="self-end">
        <input hidden defaultValue={searchParams?.page_size} name="page_size" />
        <input
          hidden
          value={formatDate(value?.from, "yyyy-MM-dd")}
          name="start_date"
        />
        <input
          hidden
          value={formatDate(value?.to, "yyyy-MM-dd")}
          name="end_date"
        />
        <SubmitButton type="submit" color="primary">
          хайх
        </SubmitButton>
      </div>
    </form>
  );
}
