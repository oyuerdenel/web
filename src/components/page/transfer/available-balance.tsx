import { Input } from "@/components/atom";
import MoneySpan from "@/components/atom/money-span";
import { useTranslations } from "next-intl";

export default function AvailableBalance({
    currency,
    avail_balance
}:{
    currency : string,
    avail_balance : number
}){
    const t = useTranslations("transfer");
    return (
                <Input
                    isReadOnly
                    label={t("available-balance")}
                    value=" "
                    endContent={
                        <MoneySpan currency={currency}>
                            {avail_balance}
                        </MoneySpan>
                    }
                    classNames={{
                        base: "flex-none w-40",
                        input: "text-transparent caret-transparent pointer-events-none",
                        label: "text-end w-full pr-sm"
                    }}
                />
    )
}