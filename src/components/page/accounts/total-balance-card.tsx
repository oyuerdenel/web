"use client";
import MoneySpan from "@/components/atom/money-span";
import withSensitivity from "@/components/atom/with-sensitivity";
import { Card, CardBody, CardHeader, cn } from "@nextui-org/react";
import { ReactNode } from "react";

export default function BalanceCard({
  children,
  icon = null,
  title,
  currency = "MNT",
}: {
  children: number;
  icon?: ReactNode;
  title: string;
  currency?: string;
}) {
  const Span = withSensitivity((props: any) => <MoneySpan {...props} />);
  return (
    <Card
      isHoverable
      className="group w-[18.75rem] bg-content2 px-lg py-md"
      shadow="none"
      classNames={{
        base: cn(
          "border-1 border-b-content3",
          "data-[hover=true]:!border-transparent",
          "data-[hover=true]:!border-primary"
        ),
      }}
    >
      <CardHeader className="p-0">
        {title}
      </CardHeader>
      <CardBody className="flex flex-row items-center p-0 gap-sm">
        {icon}
        <Span className="text-lg font-bold" currency={currency}>
          {children}
        </Span>
      </CardBody>
    </Card>
  );
}
