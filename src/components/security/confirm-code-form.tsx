'use client';

import { useState } from "react";
import { Button, Input } from "@nextui-org/react";

import TwoFactAuth from "./two-fact-auth";

export default function ConfirmCodeForm({
  onSuccess = () => { },
  onResend = (e: any) => { },
  onCancel = (e: any) => { }
}: {
  onSuccess?: Function,
  onResend?: (e: any) => void,
  onCancel?: (e: any) => void
}) {
  const [code, setCode] = useState('');
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    return false;
  };

  return <div>
    <h3>Confirmation code sent</h3>
    <form onSubmit={handleSubmit}>
      <TwoFactAuth value={code} onChange={(val) => setCode(val)} />
      <input type="hidden" name="code" value={code} />
      <Button
        type="submit"
      >
        confirm
      </Button>
      <Button
        color="secondary"
        onPress={onCancel}
      >
        cancel
      </Button>
      <Button variant="bordered" onPress={onResend}>
        resend
      </Button>
    </form>
  </div>
}