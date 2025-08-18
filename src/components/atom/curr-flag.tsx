import Image from "next/image";
import { useState } from "react";

export default function CurrencyFlag({ currCode }: { currCode?: string }) {
  const [hasError, setHasError] = useState(false);

  const imageSrc = hasError
    ? "/images/logos/flag_currencies/MNT.png"
    : `/images/logos/flag_currencies/${currCode}.svg`;

  return (
    <Image
      src={imageSrc}
      alt={`${currCode} flag`}
      width={20}
      height={20}
      className="w-6 h-6 object-contain"
      onError={() => setHasError(true)}
    />
  );
}