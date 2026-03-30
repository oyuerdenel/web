"use client";
import {
  TransferBulkUploadFormState,
  transferBulk,
  uploadBulkXlsx,
} from "@/actions/transfer/bulk";
import { Input, SubmitButton } from "@/components/atom";
import { Link } from "@heroui/react";
import { useFormState } from "react-dom";
import ReviewBulkTransfer, { getIssueCount } from "./review";
import { redirect } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import Alert from "@/components/molecules/alert";
import { useSession } from "next-auth/react";

const initialFormState = { message: null } as TransferBulkUploadFormState;

export default function TransferBulkForm() {
  const { data: session } = useSession();
  const [state, dispatch] = useFormState(uploadBulkXlsx, initialFormState);
  const [issueCount, setIssueCount] = useState(0);
  const [title, setTitle] = useState("");
  const [secondState, dispatchBulk] = useFormState(
    transferBulk,
    initialFormState
  );
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (state.data) {
      setIssueCount(getIssueCount(JSON.parse(state.data)));
    } else {
      setIssueCount(0);
    }
  }, [state]);

  if (secondState?.message && !secondState?.error) {
    redirect("/transfer/bulk/success?message=" + secondState?.message);
  }

  const t = useTranslations("transfer");
  return (
    <>
      <div className="flex flex-col gap-md p-md w-[41rem]">
        <h1 className="text-lg font-bold">
          {t.rich("bulk-transfer-guide", {
            clickHere: (chunks) => (
              <Link
                href="/BulkTranTemplate.xlsx"
                target="_blank"
                rel="noopener noreferrer"
                className="text-lg"
              >
                {chunks}
              </Link>
            ),
          })}
        </h1>
        <span>
          {t.rich("bulk-transfer-description", {
            clickHere: (chunks) => (
              <Link
                href="/BulkTranTemplateIban.xls"
                target="_blank"
                rel="noopener noreferrer"
              >
                {chunks}
              </Link>
            ),
          })}
        </span>
        <form action={dispatch}>
          <div className="grid grid-cols-7 gap-md">
            <div className="text-end self-center col-span-2">
              <label htmlFor="title" className="text-small">
                {t("bulk-transfer-title")}
              </label>
            </div>
            <div className="col-span-5">
              <Input
                isRequired
                type="text"
                id="title"
                name="title"
                value={title}
                onValueChange={setTitle}
                autoComplete="off"
                placeholder=" "
              />
            </div>
            <div className="text-end self-center col-span-2">
              <label htmlFor="title" className="text-small">
                {t("select-excel-file")}:
              </label>
            </div>
            <div className="col-span-5 flex gap-2">
              <Input
                isRequired
                accept=".xls,.xlsx"
                type="file"
                name="bulk-file"
                placeholder="*.xlsx"
                classNames={{ input: "flex justify-center", base: "flex-1" }}

              />
              <SubmitButton>{t("upload")}</SubmitButton>
            </div>
          </div>
        </form>
      </div>
      {state?.data && (
        <ReviewBulkTransfer data={JSON.parse(state.data)} className="my-md" />
      )}
      <form
        action={dispatchBulk}
        className="flex flex-col gap-md px-md w-[41rem]"
      >
        {issueCount > 0 && (
          <Alert title={t("note").toUpperCase()}>
            {t("alert-bulk-transfer-issue-count-text")}
          </Alert>
        )}
        {!state?.error && !!state?.message && (
          <Alert title={t("note").toUpperCase()}>
            {t.rich("alert-bulk-transfer-otp-email-text", {
              email: () => <strong>{session?.user?.email}</strong>,
            })}
          </Alert>
        )}
        <input type="hidden" value={state.data ? state.data : ""} name="data" />
        <input type="hidden" value={title} name="title" />
        {state?.data && issueCount == 0 && <Input
          isRequired
          isDisabled={!state?.data || issueCount > 0}
          type="password"
          name="password"
          label={t("otp")}
          placeholder={t("otp")}
          labelPlacement="outside-left"
          autoComplete="one-time-code"
          className={"w-full"}
          classNames={{
            input: "w-full",
            label: "w-[8.875rem] text-end pr-0 mr-md",
            mainWrapper: "w-full",
          }}
          onValueChange={setPassword}
        />}
        {secondState?.error && (
          <Alert variant="danger" title={t("warning").toUpperCase()}>
            {secondState.error}
          </Alert>
        )}
        {secondState?.message && (
          <Alert variant="info">{secondState.message || "test message"}</Alert>
        )}
        {state?.data && issueCount == 0 && <SubmitButton
          className="self-start"
          isDisabled={
            !state?.data || issueCount > 0 || !password || password.length == 0
          }
        >
          {t("process-transactions")}
        </SubmitButton>}
      </form>
    </>
  );
}
