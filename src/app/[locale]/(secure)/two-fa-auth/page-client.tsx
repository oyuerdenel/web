"use client";

import { useTwoFa } from "@/components/context/two-fa";
import AuthOff from "@/components/page/two-fa/disable-2fa";
import AuthOn from "@/components/page/two-fa/enable-2fa";
import { TwoFaVerification } from "@/lib/data/consts";

export default function Auth() {
  const { isEnabled, refreshIsEnable } = useTwoFa();
  const handleToggleEnabledState = async (value:boolean) => {
    await refreshIsEnable();
  }
  return (
    isEnabled  === TwoFaVerification ? <AuthOff onToggleEnabledState={handleToggleEnabledState}/> : <AuthOn onToggleEnabledState={handleToggleEnabledState}/>
  );
}