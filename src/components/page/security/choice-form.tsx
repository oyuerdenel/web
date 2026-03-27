"use client";
import { useMemo, useState } from "react";

import { RadioGroup, Radio, Button } from "@heroui/react";
import { sendConfirmation } from '@/actions/security';
import { processResponse } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import debounce from "lodash/debounce"; 
const CHOICES = ['mobile'];

if (process.env.ENABLE_EMAIL_2FA) {
  CHOICES.push("email");
}

export default function ConfirmationChannelChoiceForm({
  userData = null,
  onSuccess = () => { },
  onError = () => { },
  onCancel = (e) => { },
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
  const [initialized, setInitialized] = useState(false);

  const debouncedSend = useMemo(
    () =>
      debounce(async (method: string) => {
        const formData = new FormData();
        formData.append("method", method);
        try {
          const resp = processResponse(await sendConfirmation(formData));
          setSent(true);
          onSuccess(resp);
        } catch (e) {
          onError(e);
        }
      }, 500),
    [onSuccess, onError]
  );

  if (!initialized && userData) {
    debouncedSend(selected);
    setInitialized(true);
  }
                      
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    debouncedSend(selected);
  };

  const choices = userData
    ? CHOICES.filter((choice) =>
      Object.prototype.hasOwnProperty.call(userData, choice)
    )
    : [];

  return (
    <div>
      {/* <h3>{t("2FA-form-channel-title")}</h3> */}
      <h3>Бүртгэлгүй төхөөрөмжөөс нэвтэрч байна баталгаажуулах код таны <b>{userData?.mobile}</b> дугаар луу илгээгдсэн.</h3>
      <form onSubmit={handleSubmit} style={{ width: "75%" }}>
        <div className="flex items-center gap-4">
          {/* <RadioGroup
            value={selected}
            onValueChange={(val) => {
              setSelected(val);
              debouncedSend(val); 
            }}
            name="method"
            className="flex flex-row gap-4"
          >
            {choices.map((choice) => (
              <Radio key={`channel_${choice}`} value={choice}>
                {userData[choice]}
              </Radio>
            ))}
          </RadioGroup> */}
          
          <Button type="submit" color="primary">{sent ? t("resend") : t("send")}</Button>
        </div>
        {!hideCancel && <Button onPress={onCancel}>
          {t("cancel")}
        </Button>}
      </form>
    </div>

  );
}

