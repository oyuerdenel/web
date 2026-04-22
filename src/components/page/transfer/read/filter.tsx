import { Radio, RadioGroup } from "@heroui/react";
import { useTranslations } from "next-intl";

export const FilterValue = {
  ALL: "all",
  SUCCESS: "success",
  FAILURE: "failure"
};

export default function Filter({
  onChange = (value: string) => {},
}: {
  onChange?: (value: string) => void;
}) {
  const t = useTranslations("transfer");
  const handleSubmit = (value: string) => {
    onChange(value);
  };

  return (
    <RadioGroup
      orientation="horizontal"
      onValueChange={handleSubmit}
      classNames={{
        wrapper: "bg-content2 rounded-lg p-sm flex flex-row gap-sm",
      }}
      defaultValue={FilterValue.ALL}
    >
      <Radio value={FilterValue.ALL} className="py-sm px-lg m-0">
        {t("corp-trans-history-all")}
      </Radio>
      <Radio value={FilterValue.SUCCESS} className="py-sm px-lg m-0">
        {t("corp-trans-history-success")}
      </Radio>
      <Radio value={FilterValue.FAILURE} className="py-sm px-lg m-0">
        {t("corp-trans-history-failure")}
      </Radio>
    </RadioGroup>
  );
}
