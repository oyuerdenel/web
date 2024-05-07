"use client";
import {
  TransferBatchUploadFormState,
  validateBatchTransfer,
  uploadBatchXlsx,
} from "@/actions/statement";
import { SubmitButton } from "@/components/atom";
import { Input } from "@nextui-org/react";
import { useFormState } from "react-dom";
import ValidateBatchTransfer from "./validate";
import Link from "next/link";

const initialFormState = { message: null } as TransferBatchUploadFormState;

export default function TransferBatchForm() {
  const [state, dispatch] = useFormState(uploadBatchXlsx, initialFormState);
  const [secondState, dispatchBatch] = useFormState(
    validateBatchTransfer,
    initialFormState
  );
  return (
    <>
      <form action={dispatch}>
        <a
          href="/BulkTranTemplate.xlsx"
          target="_blank"
          rel="noopener noreferrer"
        >
          Татаж авах a
        </a>

        <Link
          href="/BulkTranTemplate.xlsx"
          target="_blank"
          rel="noopener noreferrer"
        >
          Татаж авах Link
        </Link>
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
        <input type="hidden" value={JSON.stringify(state.data)} name="data" />
        {state?.data && <ValidateBatchTransfer data={state.data} />}
        <Input
          isRequired
          type="text"
          name="title"
          label="Гарчиг"
          labelPlacement="outside"
        />
        <Input
          isRequired
          type="password"
          name="password"
          label="Нэг удаагийн нууц үг"
          placeholder="нууц үг"
          labelPlacement="outside"
        />
        {secondState?.error && (
          <div className="text-danger">{secondState.error}</div>
        )}
        <SubmitButton>send</SubmitButton>
      </form>
    </>
  );
}
