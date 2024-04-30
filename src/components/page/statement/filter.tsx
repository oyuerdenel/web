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
import { IconDropdown, IconLeft } from "react-day-picker";
import { FiCheckCircle } from "react-icons/fi";
import { LuCalendarDays } from "react-icons/lu";
import { TiArrowRight } from "react-icons/ti";
import { useTranslations } from "next-intl";
export default function StatementFilter({
  searchParams,
}: {
  searchParams?: StatementRequestBody;
}) {
  const pathname = usePathname();
  const { replace } = useRouter();
  const current_locale = useLocale();
  var locales = mn;

  const bookedDays = [new Date(2024, 5, 8), new Date(2024, 5, 9)];
  const bookedStyle = { border: "2px solid currentColor" };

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

    if (value.from === value.to) {
      console.log("equal", value);
    }
    setValue(value);
  };

  const [selectedAcct, setSelectedAcct] = useState(
    undefined as Account | undefined
  );
  return (
    <form
      onSubmit={handleSearch}
      className="flex flex-row space-x-10 items-end"
    >
      <AccountSelect
        label={"данс"}
        useFilter={false}
        isRequired
        name="account_no"
        defaultAccount={searchParams?.account_no?.toString()}
        onSelectionChange={(accts) => {
          setSelectedAcct(accts[0]);
        }}
      />
      <div>
        <div className="text-xs">огноо</div>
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
              className="px-1 py-2"
              mode="range"
              selected={value}
              onSelect={onDateChanged}
              numberOfMonths={2}
              defaultMonth={new Date(2024, 3, 8)}
              disabled={(date) =>
                date > new Date() || date < new Date("2024-03-01")
              }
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
const customComponents = {
  IconDropdown: ({ ...props }) => (
    <div style={{ border: "1px solid red" }} {...props}>
      {/* Your custom icon dropdown component */}
      Icon Dropdown
      <FiCheckCircle size={25} />
    </div>
  ),
  // Other custom components if needed
};
