"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Image } from "@heroui/react";

export default function QR({ otpauth }: { otpauth: string }) {
  const [src, setSrc] = useState("");
    console.log("otpauth",otpauth)
  useEffect(() => {
    if (!otpauth) return;
    QRCode.toDataURL(otpauth, {
      margin: 4,                 // quiet zone is important
      scale: 6,                  // crisp
      errorCorrectionLevel: "M", // default, good balance
    }).then(setSrc).catch(console.error);
  }, [otpauth]);
  console.log("src",src)
  return src ? <Image alt="QR" src={src} width={220} height={220} /> : null;
}
