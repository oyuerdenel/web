"use client";
import {
  TransferBatchUploadFormState,
  validateBatchTransfer,
  uploadBatchXlsx,
} from "@/actions/transfer";
import { SubmitButton } from "@/components/atom";
import { Input } from "@nextui-org/react";
import { useFormState } from "react-dom";
import ValidateBatchTransfer from "./validate";
import { redirect } from "next/navigation";

const initialFormState = { message: null } as TransferBatchUploadFormState;

export default function TransferBatchForm() {
  const [state, dispatch] = useFormState(uploadBatchXlsx, initialFormState);
  const [secondState, dispatchBatch] = useFormState(
    validateBatchTransfer,
    initialFormState
  );

  if (secondState?.message && !secondState?.error) {
    redirect("/transfer/batch/success?message=" + secondState?.message);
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
          name="batch-file"
          placeholder="file upload"
          label="Excel file сонгоно уу"
          labelPlacement="outside"
        />
        {state?.error && <span className="text-danger">{state.error}</span>}
        <SubmitButton>send</SubmitButton>
      </form>
      <form action={dispatchBatch}>
        <input
          type="hidden"
          value={state.data ? JSON.stringify(state.data?.data) : ""}
          name="data"
        />
        {state?.data && <ValidateBatchTransfer data={state.data} />}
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
