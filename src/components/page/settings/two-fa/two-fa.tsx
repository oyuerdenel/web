"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { fetchTwoFaStatus } from "@/actions/two-fa-auth";
import { processResponse } from "@/lib/utils/client";
import { TwoFaVerification } from "@/lib/data/consts";
import { IsEnabled } from "@/lib/data/types";
import TwoFaAuthDisable from "@/components/page/settings/two-fa/disable-2fa";
import TwoFaAuthEnable from "@/components/page/settings/two-fa/enable-2fa";
import { Spinner } from "@heroui/react"; // optional nice loader

export default function TwoFaAuth() {
  const [isEnabled, setIsEnabled] = useState<IsEnabled>(null);
  const [loading, setLoading] = useState(true);

  const refreshIsEnable = async (): Promise<IsEnabled> => {
    setLoading(true);
    try {
      const rsp = await fetchTwoFaStatus();
      const value = processResponse(rsp) as IsEnabled;
      setIsEnabled(value);
      return value;
    } catch (e) {
      toast.error((e as Error).message);
      setIsEnabled(null);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const handleToggleEnabledState = async (value: boolean) => {
    await refreshIsEnable();
  };

  useEffect(() => {
    refreshIsEnable();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-40">
        <Spinner size="lg" />
      </div>
    );
  }

  return isEnabled === TwoFaVerification ? (
    <TwoFaAuthDisable onToggleEnabledState={handleToggleEnabledState} />
  ) : (
    <TwoFaAuthEnable onToggleEnabledState={handleToggleEnabledState} />
  );
}
