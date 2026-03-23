import {
  Autocomplete,
  AutocompleteItem,
  AutocompleteProps,
} from "@heroui/react";
import { useCountries } from "../context/countries";
import { Key, useCallback, useEffect, useMemo } from "react";
import { CountryItem } from "@/lib/data/types";

export default function CountrySelect({
  value,
  onChange,
  ...props
}: Omit<AutocompleteProps, "children" | "onChange" | "value"> & {
  value?: number;
  onChange: (val: CountryItem) => void;
}) {
  const {
    countries,
    load: loadCountries,
    loading: loadingCountries,
  } = useCountries();

  useEffect(() => {
    loadCountries();
  }, [loadCountries]);

  const countryMap = useMemo(
    () =>
      new Map<number, CountryItem>(countries?.map((item) => [item.id, item])),
    [countries]
  );

  /**
   * @TODO key байхгүй үед яах вэ?
   */
  const handleSelectionChange = useCallback((key: Key | null) => {
    if (key) {
      const country = countryMap.get(Number(key));
      if (!country) return;
      onChange?.(country);
    }
  }, [countryMap, onChange]);

  return (
    <Autocomplete
      {...props}
      size="sm"
      isLoading={loadingCountries}
      selectedKey={String(value)}
      allowsCustomValue={false}
      isClearable={false}
      defaultFilter={(textValue, inputValue) =>
        textValue.toLowerCase().includes(inputValue.toLowerCase())
      }
      onSelectionChange={handleSelectionChange}
      inputProps={{
        classNames: {
          inputWrapper: "px-md"
        },
      }}
    >
      {Array.isArray(countries)
        ? countries.map((item) => (
          <AutocompleteItem key={item.id} textValue={item.name}>
            <div className="flex justify-between w-full">
              <span>{item.name}</span>
              <span className="text-xs">{item.code2}</span>
            </div>
          </AutocompleteItem>
        ))
        : null}
    </Autocomplete>
  );
}
