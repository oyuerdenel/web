"use client";
import withSensitivity from "@/components/atom/with-sensitivity";
import { Card, CardBody, CardHeader, cn } from "@nextui-org/react";
import { ReactNode } from "react";

export default function TransfersCard({
  children,
  icon = null,
  title,
}: {
  children: ReactNode;
  icon?: ReactNode;
  title: string;
}) {
  const Span = withSensitivity((props: any) => <span {...props} />);
  return (
    <Card
      isHoverable
      shadow="none"
      className="group bg-content2 p-sm"
      classNames={{
        base: cn(
          "flex-grow border-b-1 border-b-content3",
          "data-[hover=true]:!border-transparent",
          "data-[hover=true]:!border-b-primary"
        ),
      }}
    >
      <CardHeader className="text-xs p-0">{title}</CardHeader>
      <CardBody className="flex flex-row items-center p-0 gap-xs">
        {icon}
        <Span className="text-xs">{children}</Span>
      </CardBody>
    </Card>
  );
}
