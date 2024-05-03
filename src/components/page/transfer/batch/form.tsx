"use client";
import {
  TransferBatchUploadFormState,
  uploadBatchXlsx,
} from "@/actions/statement";
import { SubmitButton } from "@/components/atom";
import { Input } from "@nextui-org/react";
import { useFormState } from "react-dom";
import ValidateBatchTransfer from "./validate";

const initialFormState = { message: null } as TransferBatchUploadFormState;

export default function TransferBatchForm() {
  const [state, dispatch] = useFormState(uploadBatchXlsx, initialFormState);
  console.log(state?.data);
  return (
    <form action={dispatch}>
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
      {state?.data && <ValidateBatchTransfer data={state.data} />}
      <SubmitButton>send</SubmitButton>
    </form>
  );
}
