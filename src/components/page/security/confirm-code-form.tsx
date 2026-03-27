"use client";

import { useState } from "react";
import { Button, Checkbox } from "@heroui/react";
import { confirmCode } from "@/actions/security";
import { processResponse } from "@/lib/utils/client";
import TwoFactAuth from "@/components/molecules/two-fact-auth";
import { useTranslations } from "next-intl";

import { CancelButton } from "@/components/atom";
import { BogdError } from "@/lib/utils";

export default function ConfirmCodeForm({
  vId = "",
  onSuccess = () => { },
  onError = () => { },
  onCancel = (e: any) => { },
}: {
  vId: string | number;
  onSuccess?: Function;
  onError?: Function;
  onCancel?: (e: any) => void;
}) {
  const t = useTranslations("security");
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    try {
      const resp = await processResponse(await confirmCode(formData));
      // console.log("formData", formData);
      onSuccess(formData.get("remember_this_device") ?? false);
    } catch (e) {
      setCode("");
      if (e instanceof BogdError) {
        setErrorMessage(e.message);
      }
      onError(e);
    }
    return false
  };

  return (
    <div>
      
      <form onSubmit={handleSubmit}>
        <div className="my-4">
          {/* <h3 className={vId === "" ? "invisible" : undefined}>{t("confirm-code-sent-title")}</h3> */}
          <TwoFactAuth classNames="mt-2" value={code} onChange={(val) => { setCode(val); setErrorMessage(""); }} />
          <input type="hidden" name="code" value={code} />
          <input type="hidden" name="v_id" value={vId} />
        </div>


        <div>
          <Checkbox name="remember_this_device" value="1">
            {t("remember-this-device")}
          </Checkbox>
        </div>
        {errorMessage && <span className="text-danger">{errorMessage}</span>}
        <div className="flex gap-1 mt-2">
          <Button type="submit" color="primary" isDisabled={vId === ""}>
            {t("verify")}
          </Button>
          <CancelButton onPress={onCancel} isDisabled={vId === ""} />
        </div>
      </form>
    </div>
  );
}
