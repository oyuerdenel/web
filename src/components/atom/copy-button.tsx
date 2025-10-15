import { useTranslations } from "next-intl";
import withTooltip from "./with-tooltip";
import { toast } from "sonner";
import { Button, cn } from "@heroui/react";
import { LuCopy } from "react-icons/lu";

export function CopyButton({value, content, className, iconClassName}:{value:string, content:string, className?: string, iconClassName?: string}){
  const t = useTranslations("global");
  const TooltipButton = withTooltip(Button);
  const clickCopy = (text:any) => {
    navigator?.clipboard?.writeText(text);
    toast.info(`${text} ${t("copied")}`);
  }
  return(
    <TooltipButton
      isIconOnly
      variant="light"
      className={cn(
        `${className}`,
        "w-xl h-xl min-w-xl",
      )}
      content={content}
      onPress={() => clickCopy(value)}
    >
      <LuCopy
        size="1.25rem"
        className={cn(
          `${iconClassName}`,
          "text-content6",
        )}
      />
    </TooltipButton>
  )
}