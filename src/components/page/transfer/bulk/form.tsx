"use client";
import {
  TransferBulkUploadFormState,
  validateBulkTransfer,
  uploadBulkXlsx,
} from "@/actions/transfer";
import { SubmitButton } from "@/components/atom";
import { Input } from "@nextui-org/react";
import { useFormState } from "react-dom";
import ValidateBulkTransfer from "./validate";
import { redirect } from "next/navigation";

const initialFormState = { message: null } as TransferBulkUploadFormState;

export default function TransferBulkForm() {
  const [state, dispatch] = useFormState(uploadBulkXlsx, initialFormState);
  const [secondState, dispatchBulk] = useFormState(
    validateBulkTransfer,
    initialFormState
  );

  if (secondState?.message && !secondState?.error) {
    redirect("/transfer/bulk/success?message=" + secondState?.message);
  }
  return (
    <>
      <form action={dispatch}>
        <a
          href="/BulkTranTemplate.xlsx"
          target="_blank"
          rel="noopener noreferrer"
        >
          Жишээ xlsx татаж авах
        </a>
        <Input
          isRequired
          accept=".xls,.xlsx"
          type="file"
          name="bulk-file"
          placeholder="file upload"
          label="Excel file сонгоно уу"
          labelPlacement="outside"
        />
        {state?.error && <span className="text-danger">{state.error}</span>}
        <SubmitButton>send</SubmitButton>
      </form>
      <form action={dispatchBulk}>
        <input
          type="hidden"
          value={state.data ? JSON.stringify(state.data) : ""}
          name="data"
        />
        {state?.data && <ValidateBulkTransfer data={state.data} />}
        <Input
          isRequired
          type="text"
          name="title"
          label="Гарчиг"
          labelPlacement="outside"
          autoComplete="off"
        />
        <Input
          isRequired
          type="password"
          name="password"
          label="Нэг удаагийн нууц үг"
          placeholder="нууц үг"
          labelPlacement="outside"
          autoComplete="one-time-code"
        />
        {secondState?.error && (
          <div className="text-danger">{secondState.error}</div>
        )}
        {secondState?.message && (
          <div className="text-success">{secondState.message}</div>
        )}
        <SubmitButton>send</SubmitButton>
      </form>
    </>
  );
}
