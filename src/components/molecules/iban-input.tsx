import { addMNreplaceSpace, confirmIban, formatIban } from "@/lib/utils";
import {
  Button,
  Input,
  InputProps,
  Modal,
  ModalBody,
  ModalContent,
  ModalHeader,
} from "@heroui/react";
import { useRef, useState, KeyboardEvent, useEffect, useCallback } from "react";
import IbanCalculator from "../organism/iban-calculator";
import { useTranslations } from "next-intl";

const IBAN_LENGTH = 18;

export type IbanInputProps = Omit<InputProps, "value" | "onValueChange" | "isInvalid"> & {
  value?: string;
  isInvalid?: boolean;
  onValueChange?: (value: string) => void;
};

export default function IbanInput({
  onValueChange = (value: string) => {},
  value,
  isInvalid,
  ...props
}: IbanInputProps) {
  const sanitizeIban = (value: string | undefined) =>
    (!!value && value.replace(/\s+/g, "")) || value;

  const [iban, setIban] = useState(sanitizeIban(value));
  const inputRef = useRef<HTMLInputElement>(null);
  const [caretPosition, setCaretPosition] = useState(0);

  const [ibanInfoOpen, setIbanInfoOpen] = useState(false);

  useEffect(() => {
    if (iban?.toUpperCase() !== value?.toUpperCase()) {
      setIban(value);
    }
    // @ts-ignore react-hooks/exhaustive-deps
  }, [value]);

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text");
    const cleanIban = pasted.replace(/\D/g, "");
    const _iban = /^[a-zA-Z]{2}/.test(pasted)
      ? pasted.replace(/\s+/g, "")
      : "MN" + cleanIban.replace(/[\sa-zA-Z]+/g, "");
    onValueChange(_iban.replace(/\s+/g, ""));
    setIban(_iban.replace(/\s+/g, "").toUpperCase());
  };

  const handleModalClose = useCallback(() => {
    setIbanInfoOpen(false);
  }, []);

  const handleOnPress = useCallback(() => {
    setIbanInfoOpen(true);
  }, []);

  const handleIbanChange = useCallback((value: string) => {
    const _iban = addMNreplaceSpace(value);

    onValueChange(_iban.toUpperCase());
    setIban(_iban.toUpperCase());

    const caretPosition = inputRef.current?.selectionStart || 0;
    requestAnimationFrame(() => {
      if (inputRef.current && _iban) {
        let newCursorPosition = caretPosition;

        // If formatting inserted spaces, adjust cursor
        const spacesBefore = (value.slice(0, caretPosition).match(/\s/g) || [])
          .length;
        const spacesAfter = (
          (
            formatIban(
              _iban?.replace(/\s+/g, "").replace(/^[a-zA-Z]{1,2}/g, ""),
            ) || ""
          )
            .slice(0, caretPosition)
            .match(/\s/g) || []
        ).length;
        newCursorPosition += spacesAfter - spacesBefore;

        inputRef.current.setSelectionRange(
          newCursorPosition,
          newCursorPosition,
        );
      }
    });
  },[onValueChange]);

  const handleUse = useCallback((iban: string) => {
    handleIbanChange(iban);
    setIbanInfoOpen(false);
  }, [handleIbanChange]);

  const handleKeyUp = (e: KeyboardEvent<HTMLInputElement>) => {
    handleCaret(e.target as HTMLInputElement);
  };

  const handleCaret = (input: HTMLInputElement) => {
    var currentCaret = input.selectionStart || 0;

    if (
      caretPosition < currentCaret &&
      (currentCaret == 2 || currentCaret == 7)
    ) {
      currentCaret = currentCaret + 1;
    } else if (
      caretPosition > currentCaret &&
      (currentCaret == 8 || currentCaret == 3)
    ) {
      currentCaret = currentCaret - 1;
    }
    setCaretPosition(currentCaret);
    input.setSelectionRange(currentCaret, currentCaret);
  };

  const cleanIban =
    iban?.replace(/\s+/g, "").replace(/^[a-zA-Z]{2}/g, "") || "";

  let progress = (cleanIban.length / IBAN_LENGTH) * 100;
  progress = Math.round(Math.min(progress, 100));

  let currentStatus = 0;
  if (cleanIban.length >= 2) currentStatus = 1;
  if (cleanIban.length >= 6) currentStatus = 2;

  const t = useTranslations("global");

  const statusNames = [
    t("iban.enter-checksum"),
    t("iban.enter-bank-code"),
    t("iban.enter-account-number"),
  ];

  return (
    <div>
      <Input
        ref={inputRef}
        startContent={
          <div className="pointer-events-none flex items-center">
            <span className="text-default-400 text-small">MN</span>
          </div>
        }
        placeholder="00 0000 000000000000"
        name="iban"
        label="IBAN"
        onPaste={handlePaste}
        isInvalid={
          isInvalid || (!!iban && progress === 100 && !confirmIban(iban))
        }
        value={(!!iban && formatIban(iban?.replace(/[\sa-zA-Z]+/g, ""))) || ""}
        onValueChange={handleIbanChange}
        onKeyUp={handleKeyUp}
        {...props}
        endContent={
          <Button size="sm" onPress={handleOnPress}>
            {t("iban.calculator")}
          </Button>
        }
      />
      <div>
        {!isInvalid && (progress < 100 || confirmIban(iban)) && (
          <div className="text-tiny p-1" id="statusIndicator">
            {statusNames[currentStatus]}
          </div>
        )}
        <div className="w-full flex items-center gap-xxs h-5 -mt-1">
          <div className="flex-1 h-xs rounded-sm mx-xs">
            <div
              style={{ width: `${progress}%` }}
              className={`rounded-sm h-full ${isInvalid || (progress === 100 && !confirmIban(iban)) ? "bg-danger" : "bg-success"} transition-width ease delay-50`}
              id="progressFill"
            ></div>
          </div>
          <span className="text-sm" id="progressText">
            {progress}%
          </span>
          <span
            className={`${!confirmIban(iban) ? "text-danger" : ""}`}
            id="completionCheck"
          >
            {progress < 100
              ? "\u00A0\u00A0\u00A0\u00A0"
              : confirmIban(iban)
                ? "✓"
                : "✗"}
          </span>
        </div>
      </div>
      <Modal isOpen={ibanInfoOpen} onClose={handleModalClose}>
        <ModalContent>
          <ModalHeader>{t("iban.calculator")}</ModalHeader>
          <ModalBody>
            <IbanCalculator onUse={handleUse} submitLabel="OK" />
          </ModalBody>
        </ModalContent>
      </Modal>
    </div>
  );
}
