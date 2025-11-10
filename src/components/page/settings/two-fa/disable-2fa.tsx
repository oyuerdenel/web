"use client"
import { disableAuth } from "@/actions/two-fa-auth";
import ResponseModal, { ResponseFailed, ResponseSuccess } from "@/components/modal/response";
import Alert from "@/components/molecules/alert";
import { processResponse } from "@/lib/utils";
import { Spinner, Switch } from "@heroui/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
export default function TwoFaAuthDisable({onToggleEnabledState = (value:boolean)=>{}}:{onToggleEnabledState? : (enabled: boolean) => void}){
    const [resultMessage, setResultMessage] = useState(
        "" as string | undefined
    );
    const [success, setSuccess] = useState(false);
    const [responseSuccess, setResponseSuccess] = useState(false)
    const [isSelected, setIsSelected] = useState(true)
    const [resultModal, setResultModal] = useState(false)
    const [loading, setLoading] = useState(false)
    const t = useTranslations("settings.two-fa")
    const handleOffSubmit = async () => {
      setLoading(true)
      try {
        const response = processResponse(await disableAuth())
        setResultModal(true);
        setSuccess(response.success);
        setResultMessage(response.message);
        if(response.success){
          setResponseSuccess(true);
          setIsSelected(false)
        }
      } catch (e) {
        if (e instanceof Error) {
          toast.error(e.message);
        } else if (!!e) {
          toast.error(e as string);
        }
      }
      finally{
        setLoading(false)
      }
    };
    return(
      <div className="p-lg border-1 border-content3 flex flex-col gap-md max-w-[44rem]">
        <div className="flex flex-row items-center gap-md">
          <div className="text-sm">{t("off")}</div>
          <Switch onChange={handleOffSubmit} isSelected={isSelected} isDisabled={loading}>
            {loading && <Spinner />}
          </Switch>
        </div>
        <Alert title="Санамж">
          {t("off-warning")}
        </Alert>
        <ResponseModal
          size="sm"
          success={success}
          isOpen={resultModal}
          onClose={() => {
            setResultModal(false);
            if(responseSuccess) {
            onToggleEnabledState(false)}
          }}
        >
          {success && (
            <ResponseSuccess
            >
              {resultMessage}
            </ResponseSuccess>
          )}
          {!success && (
            <ResponseFailed>{resultMessage}</ResponseFailed>
          )}
        </ResponseModal>
      </div>
    )
}