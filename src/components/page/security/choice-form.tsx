"use client";
import { useState } from "react";

import { RadioGroup, Radio } from '@nextui-org/react';
import { sendConfirmation } from '@/actions/security';
import { processResponse } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import  Button  from "@/components/atom/button"
const CHOICES = ['mobile'];

if (process.env.ENABLE_EMAIL_2FA) {
  CHOICES.push("email");
}

export default function ConfirmationChannelChoiceForm({
  userData = null,
  onSuccess = () => {},
  onError = () => {},
  onCancel = (e) => {},
  hideCancel = false
}: {
  userData: any;
  onSuccess?: Function;
  onError?: Function;
  onCancel?: (e: any) => void;
  hideCancel: boolean
}) {
  const t = useTranslations("security");

  const [selected, setSelected] = useState("mobile");
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const formData = new FormData(e.target as HTMLFormElement);
    setSent(true);
    try {
      const resp = processResponse(await sendConfirmation(formData));
      onSuccess(resp);
    } catch (e) {
      onError(e);
    }
    return false;
  };

  const choices = userData
    ? CHOICES.filter((choice) =>
        Object.prototype.hasOwnProperty.call(userData, choice)
      )
    : [];

  return (
    <div>
      <h3>{t("2FA-form-channel-title")}</h3>
      <form onSubmit={handleSubmit} style={{ width: "75%" }}>
        <RadioGroup
          label={t("channel-choice-label")}
          value={selected}
          onValueChange={setSelected}
          name="method"
        >
          {choices.map((choice) => (
            <Radio key={`channel_${choice}`} value={choice}>
              {userData[choice]}
            </Radio>
          ))}
        </RadioGroup>
        <Button type="submit" color="primary">{sent?t("resend"):t("send")}</Button>
        {!hideCancel && <Button onPress={onCancel}>
          {t("cancel")}
        </Button>}
      </form>
    </div>
  );
}
