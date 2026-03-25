import { SubmitButton } from "@/components/atom";
import { Input, Spinner } from "@heroui/react";
import { useTranslations } from "next-intl";
import { ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { AiOutlineCheckCircle } from "react-icons/ai";
import { requestChecker, requestCheckerStatus } from "@/actions/transfer/dbs";
import { processResponse } from "@/lib/utils/client";
import {
  DbsCheckReceiverJobId,
  DbsCheckReceiverRequest,
  DbsCheckReceiverStatusRequestResponse,
} from "@/lib/data/types";
import { MdOutlineDangerous } from "react-icons/md";
export type ComplianceState =
  | "UNINIT"
  | "INIT"
  | "PENDING"
  | "SUCCESS"
  | "FAIL"
  | "ERROR"
  | string;
export default function RecipientNameInput({
  onComplianceStateChange,
}: {
  onComplianceStateChange: (value: ComplianceState) => void;
}) {
  const t = useTranslations("transfer");
  const t_dbs = useTranslations("transfer.dbs");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const errorCounterRef = useRef(0);
  const [jobId, setJobId] = useState<number | null>(null);
  const [complianceCheckState, setComplianceCheckState] = useState<ComplianceState>("UNINIT");
  const [startedStatusCheck, setStartedStatusCheck] = useState(false);
  const [toAccountName, setToAccountName] = useState("" as string);
  const [errorMessage, setErrorMessage] = useState("");
  const maxError = 2
  const handleVerifyReceiverName = async () => {
    const body = {
      name: toAccountName,
      birthday: "",
    } as DbsCheckReceiverRequest;
    try {
      stopCheckerLoop();
      setComplianceCheckState("PENDING");
      const rsp = await requestChecker(body);
      const resp = processResponse(rsp) as { name_id: number | null };
      if (resp.name_id != null) {
        setJobId(resp.name_id);
        setStartedStatusCheck(true);
        startCheckerLoop(resp.name_id);
      } else {
        setComplianceCheckState("ERROR");
        setErrorMessage("Verification job not created");
      }
    } catch (e) {
      setComplianceCheckState("ERROR");
      setErrorMessage("Receiver verification failed");
      setStartedStatusCheck(false);
      stopCheckerLoop();
    }
  };
  const checkReceiver = useCallback(async (job: number) => {
    try {
      const response = await requestCheckerStatus({
        name_id: job,
      } as DbsCheckReceiverJobId);
      const rsp = processResponse(
        response,
      ) as DbsCheckReceiverStatusRequestResponse;
      errorCounterRef.current = 0;
      if (rsp.STATUS === "PENDING") {
        return;
      }
      stopCheckerLoop();
      if (rsp.STATUS === "TRUE") {
        setErrorMessage("");
        setComplianceCheckState("SUCCESS");
        return;
      }
      if (rsp.STATUS === "FAILED") {
        setErrorMessage(rsp.REASON || "Receiver verification failed");
        setComplianceCheckState("FAIL");
        return;
      }
    } catch (error) {
      errorCounterRef.current = errorCounterRef.current + 1
      /**
       * @todo error threshold implement хийж,
       * тодорхой тооны дараалласан алдаа гарвал
       * дараахыг ажлуулах хэрэгтэй, дундуур нь амжилттай
       * болвол reset counter
       */
      if(errorCounterRef.current > maxError)
        setComplianceCheckState("ERROR");
        setErrorMessage("Receiver verification failed");
        stopCheckerLoop();
        setStartedStatusCheck(false);
    }
  }, []);

  const startCheckerLoop = (jobId: number) => {
    stopCheckerLoop();
    intervalRef.current = setInterval(() => {
      checkReceiver(jobId);
    }, 5000);
    setStartedStatusCheck(true);
  };

  const stopCheckerLoop = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setStartedStatusCheck(false);
  };

  useEffect(() => {
    return () => {
      stopCheckerLoop();
    };
  }, []);
  useEffect(() => {
    if (jobId == null || !startedStatusCheck) return;
    const interval = setInterval(() => {
      checkReceiver(jobId);
    }, 5000);
    return () => clearInterval(interval);
  }, [jobId, startedStatusCheck, checkReceiver]);
    useEffect(() => {
        onComplianceStateChange(complianceCheckState);
    }, [complianceCheckState, onComplianceStateChange]);

  const handleToAccountNameChange = (value: string) => {
    const sanitized = value.replace(/[^A-Za-z0-9 \/\-\?\:\(\)\.\,\'\+]/g, ""); //S(35)
    setToAccountName(sanitized);
    setErrorMessage("")
    if (sanitized.length == 0) setComplianceCheckState("UNINIT");
    else setComplianceCheckState("INIT");
  };
  let complianceInputEndContent: ReactNode = null;
  switch (complianceCheckState) {
    case "UNINIT":
    case "INIT":
      complianceInputEndContent = (
        <SubmitButton
          className="h-full"
          color="primary"
          onPress={handleVerifyReceiverName}
          isDisabled={complianceCheckState != "INIT"}
        >
          {t_dbs("verify")}
        </SubmitButton>
      );
      break;

    case "PENDING":
      complianceInputEndContent = <Spinner size="sm" />;
      break;

    case "SUCCESS":
      complianceInputEndContent = <AiOutlineCheckCircle color="primary" />;
      break;

    case "FAIL":
      complianceInputEndContent = <MdOutlineDangerous color="danger" />;
  }
  return (
    <Input
      isRequired
      name="toAccountName"
      label={t("receivers-name")}
      placeholder=" "
      onValueChange={handleToAccountNameChange}
      value={toAccountName}
      endContent={complianceInputEndContent}
      description={
        <div className="text-danger">
            {errorMessage}
        </div>
      }
    />
  );
}
