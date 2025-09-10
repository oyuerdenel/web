"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Image } from "@heroui/react";

export default function QR({ qr_code }: { qr_code?: string }) {
  const [src, setSrc] = useState("");
    console.log("otpauth",qr_code)
  useEffect(() => {
    if (!qr_code) return;
    QRCode.toDataURL(qr_code, {
      margin: 4,                 // quiet zone is important
      scale: 6,                  // crisp
      errorCorrectionLevel: "M", // default, good balance
    }).then(setSrc).catch(console.error);
  }, [qr_code]);
  console.log("src",src)
  return src ? <Image alt="QR" src={src} width={220} height={220} /> : null;
}
