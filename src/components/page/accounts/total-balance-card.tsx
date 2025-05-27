"use client";
import MoneySpan from "@/components/atom/money-span";
import withSensitivity from "@/components/atom/with-sensitivity";
import { Card, CardBody, CardHeader, cn } from "@heroui/react";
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
      className="group bg-[#EEF1EC] px-lg py-md"
      shadow="none"
      classNames={{
        base: cn(
          "flex-1",
        ),
      }}
    >
      <CardHeader className="p-0 text-content6">
        {title}
      </CardHeader>
      <CardBody className="flex flex-row items-center p-0 gap-sm">
        {icon}
        <Span className="text-lg font-semibold" currency={currency}>
          {children}
        </Span>
      </CardBody>
    </Card>
  );
}
