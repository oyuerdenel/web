"use client";

import {
  fetchAimags,
  fetchKhoroos,
  fetchSoums,
  searchByAddress,
} from "@/actions/bpay";
import { Input, SubmitButton } from "@/components/atom";
import Select from "@/components/atom/select";
import { Aimag } from "@/lib/bpay";
import { SearchResult } from "@/lib/bpay/types";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalProps,
  SelectItem,
  type Selection,
} from "@heroui/react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { useFormState } from "react-dom";

export default function SearchAddressModal({
  isOpen = false,
  onOpenChange = (isOpen: boolean) => {},
  onSuccess = (data: SearchResult[]) => {},
  ...props
}: Omit<ModalProps, "children"> & {
  onSuccess?: (data: SearchResult[]) => void;
}) {
  const t = useTranslations("bpay");
  const [aimags, setAimags] = useState([] as Aimag[]);
  const [soums, setSoums] = useState(undefined as Aimag[] | undefined);
  const [khoroos, setKhoroos] = useState(undefined as Aimag[] | undefined);

  const [aimag, setAimag] = useState(undefined as Aimag | undefined);
  const [soum, setSoum] = useState(undefined as Aimag | undefined);
  const [khoroo, setKhoroo] = useState(undefined as Aimag | undefined);

  const [response, formAction] = useFormState(
    searchByAddress,
    null as null | string | SearchResult[]
  );
  useEffect(() => {
    if (Array.isArray(response)) {
      onSuccess(response);
    }
    // eslint-disable-next-line
  }, [response]);

  const handleOpenChange = useCallback(
    (isOpen: boolean) => {
      if (!isOpen) {
        setAimag(undefined);
        setSoums(undefined);
        setSoum(undefined);
        setKhoroos(undefined);
      }
      onOpenChange(isOpen);
    },
    [onOpenChange]
  );

  const handleAimagChange = useCallback(
    (keys: Selection) => {
      if (keys instanceof Set) {
        const values = Array.from(keys.values()) as number[];
        if (values.length > 0) {
          setAimag(aimags.find((a) => a.id == values[0]));
        }
        setSoums(undefined);
        setSoum(undefined);
        setKhoroos(undefined);
      }
    },
    [aimags]
  );

  const handleSoumChange = useCallback(
    (keys: Selection) => {
      if (keys instanceof Set) {
        const values = Array.from(keys.values()) as number[];
        if (values.length > 0 && Array.isArray(soums)) {
          setSoum(soums.find((a) => a.id == values[0]));
        }
        setKhoroos(undefined);
      }
    },
    [soums]
  );

  useEffect(() => {
    if (aimags.length == 0 && isOpen) {
      fetchAimags().then((aimags: Aimag[]) => {
        setAimags(aimags);
      });
    }
  }, [aimags, isOpen]);

  useEffect(() => {
    if (aimag && isOpen) {
      fetchSoums(aimag.id).then((soums: Aimag[]) => {
        setSoums(soums);
      });
    }
    // eslint-disable-next-line
  }, [aimag]);

  useEffect(() => {
    if (aimag && soum && isOpen) {
      fetchKhoroos(aimag.id, soum.id).then((soums: Aimag[]) => {
        setKhoroos(soums);
      });
    }
    // eslint-disable-next-line
  }, [soum]);

  const selectedAimag = new Set([] as number[]);
  if (aimag) selectedAimag.add(aimag.id);
  const selectedSoum = new Set([] as number[]);
  if (soum) selectedSoum.add(soum.id);
  return (
    <Modal isOpen={isOpen} onOpenChange={handleOpenChange} {...props}>
      <ModalContent>
        <form action={formAction}>
          <ModalHeader>{t("seach-by-address")}</ModalHeader>
          <ModalBody>
            <Select
              label={t("provice-city")}
              isLoading={aimags.length == 0}
              selectedKeys={selectedAimag}
              onSelectionChange={handleAimagChange}
              name="aimagId"
            >
              {aimags.map((aimag) => (
                <SelectItem key={aimag.id}>{aimag.name}</SelectItem>
              ))}
            </Select>

            <Select
              label={t("town-district")}
              isDisabled={!aimag}
              isLoading={!soums && !!aimag}
              selectedKeys={selectedSoum}
              onSelectionChange={handleSoumChange}
              name="soumId"
            >
              {Array.isArray(soums)
                ? soums.map((soum) => (
                    <SelectItem key={soum.id}>{soum.name}</SelectItem>
                  ))
                : []}
            </Select>
            <Select
              label={t("subdistrict")}
              isDisabled={!soum || khoroos?.length == 0}
              isLoading={!khoroos && !!soum}
              name="khorooId"
            >
              {Array.isArray(khoroos)
                ? khoroos.map((kh) => (
                    <SelectItem key={kh.id}>{kh.name}</SelectItem>
                  ))
                : []}
            </Select>
            <Input label={t("building")} name="bairNum" />
            <Input label={t("door")} name="haalgaNum" />
          </ModalBody>
          <ModalFooter>
            <SubmitButton>{t("search")}</SubmitButton>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
}
