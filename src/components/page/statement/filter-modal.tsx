"use client";
import FilterInput from "@/components/atom/filter-input";
import { RangeRadio } from "@/components/atom/range-radio";
import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalHeader,
  RadioGroup,
} from "@nextui-org/react";
import { useFormatter, useTranslations } from "next-intl";
import { ReactNode, useEffect, useState } from "react";
import { toNumber } from "@/lib/utils";
import { StatementRequestBody } from "@/lib/data/types";

export type FilterType = {
  description: string;
  account: string;
  minAmount: number;
  maxAmount: number;
  range: string;
};

const initialFilterValue = {
  description: "",
  account: "",
  minAmount: 0,
  maxAmount: 0,
  range: "",
};

export default function FilterModal({
  isOpen,
  onOpenChange,
  searchParams,
  onFilterChange = (filter: FilterType) => {},
}: {
  isOpen: boolean;
  onOpenChange: () => void;
  searchParams: StatementRequestBody;
  onFilterChange?: (filter: FilterType) => void;
}) {
  const t = useTranslations("statement");
  const format = useFormatter();
  const [filter, setFilter] = useState({
    description: searchParams.description ?? initialFilterValue.description,
    account: searchParams.account ?? initialFilterValue.account,
    minAmount: searchParams.minAmount ?? initialFilterValue.minAmount,
    maxAmount: searchParams.maxAmount ?? initialFilterValue.maxAmount,
    range: initialFilterValue.range,
  });

  useEffect(() => {
    onFilterChange({
      description: searchParams.description ?? initialFilterValue.description,
      account: searchParams.account ?? initialFilterValue.account,
      minAmount: searchParams.minAmount ?? initialFilterValue.minAmount,
      maxAmount: searchParams.maxAmount ?? initialFilterValue.maxAmount,
      range: initialFilterValue.range,
    });
  }, []);

  const handleClear = () => {
    setFilter(initialFilterValue);
    setSelected("");
  };
  const [selected, setSelected] = useState("");
  const handleRangeChange = (value: any) => {
    setSelected(value);
    setFilter((prev) => ({
      ...prev,
      range: value,
    }));
  };

  const ranges = [
    { value: "today", label: `${t("filter-range-today")}` },
    { value: "three_days", label: `${t("filter-range-3days")}` },
    { value: "week", label: `${t("filter-range-7days")}` },
    { value: "one_month", label: `${t("filter-range-1month")}` },
    {
      value: "three_months",
      label: `${t("filter-range-3months")}`,
      className: "col-span-2",
    },
  ];

  return (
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
              <div className="flex flex-col gap-md">
                <RadioGroup
                  classNames={{ wrapper: "grid grid-cols-2 gap-3 pb-2" }}
                  value={selected}
                  onValueChange={handleRangeChange}
                >
                  {ranges.map(({ value, label, className }) => (
                    <RangeRadio key={value} value={value} className={className}>
                      {label}
                    </RangeRadio>
                  ))}
                </RadioGroup>
                <Container>
                  <Label>{t("filter-account")}</Label>
                  <FilterInput
                    change={filter.account !== initialFilterValue.account}
                    name="account"
                    placeholder="ex. 8001008888"
                    value={filter.account}
                    onChange={(e) =>
                      setFilter({
                        ...filter,
                        account: e.target.value,
                      })
                    }
                  />
                </Container>
                <Container>
                  <Label>{t("filter-amount")}</Label>
                  <div className="flex flex-row gap-md w-full">
                    <Container_Amount label={t("filter-min-amount")}>
                      <FilterInput
                        change={
                          filter.minAmount !== initialFilterValue.minAmount
                        }
                        name="min_amount"
                        placeholder="10.00"
                        value={format.number(filter.minAmount, {
                          maximumFractionDigits: 2,
                        })}
                        onChange={(e) => {
                          var numericValue = toNumber(e.target.value);
                          if (!isNaN(numericValue)) {
                            setFilter({
                              ...filter,
                              minAmount: numericValue,
                            });
                          }
                        }}
                      />
                    </Container_Amount>
                    <Container_Amount label={t("filter-max-amount")}>
                      <FilterInput
                        change={
                          filter.maxAmount !== initialFilterValue.maxAmount
                        }
                        name="max_amount"
                        placeholder="000000000"
                        value={format.number(filter.maxAmount, {
                          maximumFractionDigits: 2,
                        })}
                        onChange={(e) => {
                          var numericValue = toNumber(e.target.value);
                          numericValue = !isNaN(numericValue)
                            ? numericValue
                            : filter.maxAmount;
                          setFilter({
                            ...filter,
                            maxAmount: numericValue,
                          });
                        }}
                      />
                    </Container_Amount>
                  </div>
                </Container>
                <Container>
                  <Label>{t("filter-description")}</Label>
                  <FilterInput
                    change={
                      filter.description !== initialFilterValue.description
                    }
                    name="description"
                    placeholder="test"
                    value={filter.description}
                    onChange={(e) =>
                      setFilter({
                        ...filter,
                        description: e.target.value,
                      })
                    }
                  />
                </Container>
                <div className="flex justify-between py-md">
                  <Button onPress={handleClear}>{t("filter-clear")}</Button>
                  <Button
                    onPress={() => {
                      onFilterChange(filter);
                      onClose();
                    }}
                    color="primary"
                  >
                    {t("filter")}
                  </Button>
                </div>
              </div>
            </ModalBody>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}

function Label({ children }: { children: ReactNode }) {
  return <span className="font-semibold text-md">{children}</span>;
}
function Container({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-xs py-xs">{children}</div>
  );
}
function Container_Amount({
  children,
  label,
}: {
  children: ReactNode;
  label: string;
}) {
  return (
    <div className="flex flex-1 flex-col gap-xs">
      {children}
      <span className="text-center text-sm text-content6">{label}</span>
    </div>
  );
}
