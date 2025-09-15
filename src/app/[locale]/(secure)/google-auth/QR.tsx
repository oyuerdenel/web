"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Image } from "@heroui/react";

export default function QR({ qr_code }: { qr_code?: string }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    if (!qr_code) return;
    QRCode.toDataURL(qr_code, {
      margin: 1,
      scale: 6,
      errorCorrectionLevel: "M",
    }).then(setSrc).catch(console.error);
  }, [qr_code]);
  return src ? <Image alt="QR" src={src} width={220} height={220} className=""/> : null;
}
