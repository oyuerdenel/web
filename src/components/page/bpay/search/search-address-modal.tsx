"use client";

import { fetchAimags, fetchKhoroos, fetchSoums } from "@/actions/bpay";
import { Aimag } from "@/lib/bpay";
import {
  Button,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalProps,
  Select,
  SelectItem,
  type Selection,
} from "@nextui-org/react";
import { useCallback, useEffect, useState } from "react";

export default function SearchAddressModal({
  isOpen = false,
  isDismissable = true,
  onOpenChange = (isOpen: boolean) => {},
  ...props
}: Omit<ModalProps, "children">) {
  const [aimags, setAimags] = useState([] as Aimag[]);
  const [soums, setSoums] = useState(undefined as Aimag[] | undefined);
  const [khoroos, setKhoroos] = useState(undefined as Aimag[] | undefined);

  const [aimag, setAimag] = useState(undefined as Aimag | undefined);
  const [soum, setSoum] = useState(undefined as Aimag | undefined);
  const [khoroo, setKhoroo] = useState(undefined as Aimag | undefined);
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
  }, [aimag]);

  useEffect(() => {
    if (aimag && soum && isOpen) {
      fetchKhoroos(aimag.id, soum.id).then((soums: Aimag[]) => {
        setKhoroos(soums);
      });
    }
  }, [soum]);

  const selectedAimag = new Set([] as number[]);
  if (aimag) selectedAimag.add(aimag.id);
  const selectedSoum = new Set([] as number[]);
  if (soum) selectedSoum.add(soum.id);
  return (
    <Modal
      isOpen={isOpen}
      isDismissable={isDismissable}
      onOpenChange={handleOpenChange}
      {...props}
    >
      <ModalContent>
        <ModalHeader>Хаягаар хайх</ModalHeader>
        <ModalBody>
          <Select
            label="Аймаг/Хот"
            isLoading={aimags.length == 0}
            selectedKeys={selectedAimag}
            onSelectionChange={handleAimagChange}
          >
            {aimags.map((aimag) => (
              <SelectItem key={aimag.id}>{aimag.name}</SelectItem>
            ))}
          </Select>

          <Select
            label="Сум/Дүүрэг"
            isDisabled={!aimag}
            isLoading={!soums && !!aimag}
            selectedKeys={selectedSoum}
            onSelectionChange={handleSoumChange}
          >
            {Array.isArray(soums)
              ? soums.map((soum) => (
                  <SelectItem key={soum.id}>{soum.name}</SelectItem>
                ))
              : []}
          </Select>
          <Select
            label="Хороо"
            isDisabled={!soum || khoroos?.length == 0}
            isLoading={!khoroos && !!soum}
          >
            {Array.isArray(khoroos)
              ? khoroos.map((kh) => (
                  <SelectItem key={kh.id}>{kh.name}</SelectItem>
                ))
              : []}
          </Select>
          <Input label="Байр" />
          <Input label="Хаалганы дугаар" />
        </ModalBody>
        <ModalFooter>
          <Button>Хайх</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
