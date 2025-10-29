"use client";

import { useTwoFa } from "@/components/context/two-fa";
import TwoFaAuthDisable from "@/components/page/settings/two-fa/disable-2fa";
import TwoFaAuthEnable from "@/components/page/settings/two-fa/enable-2fa";
import { TwoFaVerification } from "@/lib/data/consts";

export default function TwoFaAuth() {
  const { isEnabled, refreshIsEnable } = useTwoFa();
  const handleToggleEnabledState = async (value:boolean) => {
    await refreshIsEnable();
  }
  return (
    isEnabled  === TwoFaVerification ? <TwoFaAuthDisable onToggleEnabledState={handleToggleEnabledState}/> : <TwoFaAuthEnable onToggleEnabledState={handleToggleEnabledState}/>
  );
}