"use client"
import { disableAuth } from "@/actions/google-auth";
import ResponseModal, { ResponseFailed, ResponseSuccess } from "@/components/modal/response";
import { processResponse } from "@/lib/utils";
import { Spinner, Switch } from "@heroui/react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
export default function AuthOff(){
    const router = useRouter();
    const [resultMessage, setResultMessage] = useState(
        "" as string | undefined
    );
    const [success, setSuccess] = useState(false)
    const [isSelected, setIsSelected] = useState(true)
    const [resultModal, setResultModal] = useState(false)
    const [loading, setLoading] = useState(false)
    const handleOffSubmit = async () => {
      setLoading(true)
      try {
        const response = processResponse(await disableAuth())
        setResultModal(true);
        setSuccess(response.success);
        setResultMessage(response.message);
        if(response.success){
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
       <div>
        <Switch onChange={handleOffSubmit} isSelected={isSelected} isDisabled={loading}>
          {loading && <Spinner />}
        </Switch>
        <ResponseModal
          size="sm"
          success={success}
          isOpen={resultModal}
          onClose={() => {
            setResultModal(false);
            router.refresh();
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