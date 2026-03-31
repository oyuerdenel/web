"use client";

import { InvoiceTab } from "@/components/molecules/invoice-tab";
import { HiPlusSmall } from "react-icons/hi2";
import { Button } from "@heroui/react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

 export default function PaymentRequest() {
const t = useTranslations("transfer");
const t_invoice = useTranslations("paymentRequest");
const router = useRouter();
const handleOpenNewInvoice = () =>{
    router.push('/paymentRequest/newInvoice');
}
  return (
    <div>
      <div>
        <InvoiceTab />
      </div>
    </div>
  );
}