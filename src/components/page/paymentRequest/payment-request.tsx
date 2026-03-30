"use client";

import { InvoiceTab } from "@/components/molecules/invoice-tab";
import { HiPlusSmall } from "react-icons/hi2";
import { Button } from "@heroui/react";
import { useTranslations } from "next-intl";

 export default function PaymentRequest() {
const t = useTranslations("paymentRequest");

const handleOpenNewInvoice = () =>{
    console.log("new invoice")
}
  return (
    <div>
        {/* <AcceptInvoice /> */}
        
      <InvoiceTab />

      {/* <Button onPress={handleOpenNewInvoice}  className="w-full bg-content2  font-semibold">
        <HiPlusSmall  className="text-base" />
        "{t("new-invoice")}"
      </Button> */}
    </div>
  );
}