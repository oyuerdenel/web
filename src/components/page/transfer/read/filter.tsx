import RadioGroup from "@/components/atom/radio-group";
import { Radio } from "@heroui/react";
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
      defaultValue={FilterValue.ALL}
    >
      <Radio value={FilterValue.ALL}>
        {t("corp-trans-history-all")}
      </Radio>
      <Radio value={FilterValue.SUCCESS}>
        {t("corp-trans-history-success")}
      </Radio>
      <Radio value={FilterValue.FAILURE}>
        {t("corp-trans-history-failure")}
      </Radio>
    </RadioGroup>
  );
}
