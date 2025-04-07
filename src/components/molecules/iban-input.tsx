import { confirmIban } from "@/lib/utils";
import { Input, InputProps } from "@heroui/react";
import { useState } from "react";

/**
 * @todo i18n
 */
const statusNames = [
  'Хяналтын дугаар оруулах',
  'Банкны код оруулах',
  'Дансны дугаар оруулах'
];


const IBAN_LENGTH = 18;

export default function IbanInput({ onValueChange = (value: string) => { }, value, ...props }: InputProps) {
  const sanitizeIban = (value: string | undefined) => !!value && value.replace(/\s+/g, '') || value;

  const [iban, setIban] = useState(sanitizeIban(value));

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text");
    const cleanIban = pasted.replace(/\s+/g, '').replace(/^[a-zA-Z]{2}/g, ''); // Remove first 2 chars
    onValueChange(pasted.replace(/\s+/g, ''));
    setIban(pasted.replace(/\s+/g, ''));
  };

  const handleIbanChange = (value: string) => {
    console.log("value: ", value);
    const _iban = "MN" + value.replace(/\s+/g, '');
    onValueChange(_iban.toUpperCase());
    setIban(_iban.toUpperCase());


  }

  const formatIban = (value: string | undefined) => {
    if (!value) return value;


    if (value.length > 0) {
      var formattedValue = value.substring(0, 2) as string;
      if (value.length > 2) {
        formattedValue += ' ' + value.substring(2, 6);
      }
      if (value.length > 6) {
        formattedValue += ' ' + value.substring(6);
      }
      return formattedValue;
    }

    return value;
  }


  const cleanIban = iban?.replace(/\s+/g, '').replace(/^[a-zA-Z]{2}/g, '') || "";


  let progress = (cleanIban.length / IBAN_LENGTH) * 100;
  progress = Math.round(Math.min(progress, 100));

  let currentStatus = 0;
  if (cleanIban.length >= 2) currentStatus = 1;
  if (cleanIban.length >= 6) currentStatus = 2;

  return <>
    <Input
      startContent={<div className="pointer-events-none flex items-center">
        <span className="text-default-400 text-small">MN</span>
      </div>}
      placeholder="00 0000 000000000000"
      name="iban"
      label="IBAN"
      onPaste={handlePaste}
      isInvalid={!!iban && progress === 100 && !confirmIban(iban)}
      value={!!iban && formatIban(iban?.replace(/\s+/g, '').replace(/^[a-zA-Z]{1,2}/g, '')) || iban}
      onValueChange={handleIbanChange}
      {...props}
    />
    <div className="-mt-2">
      {(progress < 100 || confirmIban(iban)) && <div className="text-tiny p-1" id="statusIndicator">{statusNames[currentStatus]}</div>}
      <div className="w-full flex items-center gap-xxs h-5 -mt-1">
        <div className="flex-1 h-xs rounded-sm mx-xs">
          <div style={{ width: `${progress}%` }} className={`rounded-sm h-full ${progress === 100 && !confirmIban(iban) ? "bg-danger" : "bg-success"} transition-width ease delay-50`} id="progressFill"></div>
        </div>
        <span className="text-sm" id="progressText">{progress}%</span>
        <span className={`${!confirmIban(iban) ? 'text-danger' : ''}`} id="completionCheck">{progress < 100 ? "\u00A0\u00A0\u00A0\u00A0" : confirmIban(iban) ? '✓' : '✗'}</span>
      </div>
    </div>
  </>
}