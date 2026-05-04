import {
  Autocomplete as HeroAutocomplete,
  type AutocompleteProps
} from "@heroui/react";
import { CONTENT_LABEL_CLASS } from "./input";

export default function Autocomplete({
  inputProps,
  ...props
}: AutocompleteProps) {
  return (
    <HeroAutocomplete
      {...props}
      inputProps={{
        ...inputProps,
        classNames: {
          ...inputProps?.classNames,
          label: `${CONTENT_LABEL_CLASS} text-sm
            ${inputProps?.classNames?.label ?? ""}
          `,
          inputWrapper: `
            !outline-none
            ring-0
            rounded-md
            px-md transition-colors !bg-default-100
            hover:!bg-default-200

            group-data-[focus=true]:border-primary-500
            group-data-[focus=true]:border-1
            group-data-[focus=true]:border-primary-500
            group-data-[focus=true]:hover:!bg-default-50

            group-data-[focus-visible=true]:ring-0

            group-data-[invalid=true]:hover:!bg-default-200
            group-data-[invalid=true]:group-data-[focus=true]:!bg-default-50
            group-data-[invalid=true]:group-data-[focus=true]:hover:!bg-default-50
            group-data-[invalid=true]:group-data-[focus=true]:border-1
            group-data-[invalid=true]:group-data-[focus=true]:border-danger

            group-data-[disabled=true]:opacity-80
            group-data-[disabled=true]:cursor-not-allowed

            group-data-[readonly=true]:!bg-default/5
            group-data-[readonly=true]:!border-1
            group-data-[readonly=true]:!border-default-100
            group-data-[readonly=true]:cursor-default
            ${inputProps?.classNames?.inputWrapper ?? ""}
          `,
        },
      }}
    />
  );
}