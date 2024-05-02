"use client";

import { useState } from "react";
import { Checkbox } from "@nextui-org/react";
import { confirmCode } from "@/actions/security";
import { processResponse } from "@/lib/utils/client";
import TwoFactAuth from "@/components/molecules/two-fact-auth";
import { useTranslations } from "next-intl";

import { CancelButton } from "@/components/atom";
import Button from "@/components/atom/button";

export default function ConfirmCodeForm({
  vId = "",
  onSuccess = () => {},
  onError = () => {},
  onResend = (e: any) => {},
  onCancel = (e: any) => {},
}: {
  vId: string | number;
  onSuccess?: Function;
  onError?: Function;
  onResend?: (e: any) => void;
  onCancel?: (e: any) => void;
}) {
  const t = useTranslations("security");
  const [code, setCode] = useState("");
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    try {
      const resp = await processResponse(await confirmCode(formData));
      // console.log("formData", formData);
      onSuccess(formData.get("remember_this_device") ?? false);
    } catch (e) {
      // console.log(e);
      setCode("");
      onError(e);
    }
    return false;
  };

  return (
    <div>
      <h3>Verification code sent</h3>
      <form onSubmit={handleSubmit}>
        <TwoFactAuth value={code} onChange={(val) => setCode(val)} />
        <input type="hidden" name="code" value={code} />
        <input type="hidden" name="v_id" value={vId} />

        <div>
          <Checkbox name="remember_this_device" value="1">
            {t("remember-this-device")}
          </Checkbox>
        </div>
        <div className="flex gap-1">
          <CancelButton onPress={onCancel} />
          <Button variant="bordered" onPress={onResend}>
            {t("resend")}
          </Button>
          <Button type="submit" color="primary">
            {t("verify")}
          </Button>
        </div>
      </form>
    </div>
  );
}
