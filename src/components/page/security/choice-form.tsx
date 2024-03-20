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
}: {
  userData: any;
  onSuccess?: Function;
  onError?: Function;
  onCancel?: (e: any) => void;
}) {
  const t = useTranslations("security");

  const [selected, setSelected] = useState("mobile");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const formData = new FormData(e.target as HTMLFormElement);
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
      <h3>2FA confirmation code channel selection</h3>
      <form onSubmit={handleSubmit} style={{ width: "75%" }}>
        <RadioGroup
          label="Choose one of the following channels"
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
        <Button type="submit">send</Button>
        <Button onPress={onCancel} color="secondary">
          cancel
        </Button>
      </form>
    </div>
  );
}
