"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Image, Skeleton } from "@heroui/react";
import { useTranslations } from "next-intl";

export default function QR({ qr_code }: { qr_code?: string }) {
  const t = useTranslations("settings")
  const [src, setSrc] = useState("");
  const [hasError,setHasError] = useState(false);
  useEffect(() => {
    if (!qr_code) return;
    QRCode.toDataURL(qr_code, {
      margin: 1,
      scale: 6,
      errorCorrectionLevel: "M",
    })
    .then(setSrc)
    .catch(() => {
      setHasError(true);
    });
  }, [qr_code]);
  if(hasError){
    return(
      <div className="h-[200px] w-[200px] border-1 border-content2 rounded-lg m-sm p-md text-xs text-center content-center">
        {t("two-fa.failed-qr")}
      </div>
    )
  }
  return src ?
    <Image alt="QR" src={src} width={220} height={220} className=""/>
    :
    <Skeleton className="rounded-lg">
      <div className="h-[220px] w-[220px]" />
    </Skeleton>
}
