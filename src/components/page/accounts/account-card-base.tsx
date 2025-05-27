"use client";
import {
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  cn,
} from "@heroui/react";
import { ReactNode } from "react";
const bgColorMap: Record<string, string> = {
  primary: "bg-primary-400/15",
  warning: "bg-warning-400/15",
  danger: "bg-green-500/15",
}
export default function AccountCardBase({
  color,
  isPressable,
  header,
  footer,
  body,
  onPress
} : {
  color: string,
  isPressable?:boolean,
  header:ReactNode,
  footer?:ReactNode,
  body:ReactNode,
  onPress?:()=>void
}) {
  return (
    <Card
      isPressable={isPressable}
      as="div"
      disableRipple
      onPress={onPress}
      fullWidth
      isHoverable
      className="group"
      classNames={{
        base: cn(
          "border-content3 border-1",
          "data-[hover=true]:!border-transparent",
          "data-[hover=true]:!border-b-primary"
        ),
      }}
    >
      <CardHeader
        className={cn(
          "flex flex-row justify-between items-center gap-xs px-md py-ssm",
          `${bgColorMap[color]}`,
          "group-hover:bg-primary group-hover:text-primary-foreground",
          "group-focus-within:bg-primary group-focus-within:text-primary-foreground"
        )}
      >
        {header}
      </CardHeader>
      <CardBody
        className={cn(
          "flex flex-row items-center justify-between gap-xs py-ssm px-md",
          "gap-xs py-ssm px-md",
          "group-hover:bg-background",
          "group-focus-within:bg-background"
        )}
      >
          {body}
      </CardBody>
      <CardFooter
        className={cn(
          "p-0",
          "group-hover:bg-background",
          "group-focus-within:bg-background"
        )}
      >
        {footer}
      </CardFooter>
    </Card>
  );
}
