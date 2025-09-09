import Image from "next/image";

export default function CurrencyFlag({ currCode }: { currCode?: string }) {
  if (!currCode) return null;
  return (
    <Image
      src={`/images/logos/flag_currencies/${currCode}.svg`}
      alt={`${currCode} flag`}
      width={20}
      height={20}
      className="w-6 h-6 object-contain"
    />
  );
}