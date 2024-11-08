import { Radio, RadioGroup } from "@nextui-org/react";
import { useTranslations } from "next-intl";

export default function Filter({
  onChange = (value: string) => {},
}: {
  onChange?: (value: string) => void;
}) {
  const t = useTranslations("transfer");
  const handleSubmit = (value: string) => {
    console.log("handleSubmit", value);
    onChange(value);
  };

  return (
    <RadioGroup
      orientation="horizontal"
      onValueChange={handleSubmit}
      classNames={{
        wrapper: "bg-content2 rounded-lg p-sm flex flex-row gap-sm",
      }}
    >
      <Radio value="all" className="py-sm px-lg m-0">
        {t("corp-trans-history-all")}
      </Radio>
      <Radio value="success" className="py-sm px-lg m-0">
        {t("corp-trans-history-success")}
      </Radio>
      <Radio value="failure" className="py-sm px-lg m-0">
        {t("corp-trans-history-failure")}
      </Radio>
    </RadioGroup>
  );
}
