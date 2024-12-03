"use client";
import {
  Card,
  CardBody,
  CardHeader,
  cn,
} from "@nextui-org/react";
import { ReactNode } from "react";
export default function AccountCardBase({ className, header, footer, headerClassName, body, bodyClassName, onPress }: { className?:String, header:ReactNode, footer?:ReactNode, headerClassName?:String, body:ReactNode, bodyClassName?:String, onPress?:()=>void }) {
  return (
    <Card
      isPressable
      onPress={onPress}
      fullWidth
      shadow="none"
      isHoverable
      className="group"
      classNames={{
        base: cn(
          className,
          "border-content3 border-1",
          "data-[hover=true]:!border-transparent",
          "data-[hover=true]:!border-b-primary"
        ),
      }}
    >
      <CardHeader
        className={cn(
          headerClassName,
          "flex flex-row justify-between gap-xs px-md py-ssm",
          "bg-content2",
          "group-hover:bg-primary group-hover:text-primary-foreground",
          "group-focus-within:bg-primary group-focus-within:text-primary-foreground"
        )}
      >
        {header}
      </CardHeader>
      <CardBody
        className={cn(
          "gap-xs py-ssm px-md",
          "group-hover:bg-background",
          "group-focus-within:bg-background"
        )}
      >
        <div className={cn(
          bodyClassName,
          "flex flex-row items-center"
        )}>
          {body}
        </div>
        {footer}
      </CardBody>
    </Card>
  );
}
