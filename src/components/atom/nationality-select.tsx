"use client";

import countries from "i18n-iso-countries";
import enLocale from "i18n-iso-countries/langs/en.json";
import { Autocomplete, AutocompleteItem } from "@heroui/react";

countries.registerLocale(enLocale);

const NATIONALITIES = Object.entries(
  countries.getNames("en", { select: "official" })
)
  .map(([iso2, label]) => ({
    iso2,   // "MN"
    label // "Mongolia"
  }))
  .sort((a, b) => a.label.localeCompare(b.label));

type Props = {
  value?: string;
  onChange: (val: string) => void;
  isDisabled?: boolean;
  label?: string;
};

export default function NationalitySelect({
  value,
  onChange,
  isDisabled,
  label
}: Props) {
  return (
    <Autocomplete
      size="sm"
      label={label}
      className="w-full col-span-3"
      selectedKey={value}
      isDisabled={isDisabled}
      allowsCustomValue={false}
      isClearable={false}
      defaultFilter={(textValue, inputValue) =>
        textValue
          .toLowerCase()
          .includes(inputValue.toLowerCase())
      }
      onSelectionChange={(key) => {
        if (key) onChange(key as string);
      }}
    >
      {NATIONALITIES.map((n) => (
        <AutocompleteItem key={n.iso2} textValue={n.label}>
          <div className="flex justify-between w-full">
            {/* <span className="text-lg">{getFlagEmoji(n.iso2)}</span> */}
            <span>{n.label}</span>
            <span className="text-xs">{n.iso2}</span>
          </div>
        </AutocompleteItem>
      ))}
    </Autocomplete>
  );
}
//npm install react-country-flag
// const getFlagEmoji = (countryCode: string) =>
//   countryCode
//     .toUpperCase()
//     .replace(/./g, (char) =>
//       String.fromCodePoint(127397 + char.charCodeAt(0))
//     );