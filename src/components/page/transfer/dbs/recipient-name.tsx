import { Input, SubmitButton } from "@/components/atom";
import { Spinner } from "@heroui/react";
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
import { InputProps } from "@/components/atom/input";
export type ComplianceState =
  | "UNINIT"
  | "INIT"
  | "PENDING"
  | "SUCCESS"
  | "FAIL"
  | "ERROR"
  | string;
const MAX_ERROR_COUNT = 3;
const CHECK_INTERVAL = 5000;
export default function RecipientNameInput({
  onComplianceStateChange,
  onNameChange,
  ...props
}: {
  onComplianceStateChange: (value: ComplianceState) => void;
  onNameChange: (value: string) => void;
} & InputProps) {
  const t = useTranslations("transfer");
  const t_dbs = useTranslations("transfer.dbs");

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const errorCounterRef = useRef(0);
  const jobIdRef = useRef<number | null>(null);

  const [complianceCheckState, setComplianceCheckState] =
    useState<ComplianceState>("UNINIT");
  const [toAccountName, setToAccountName] = useState("" as string);
  const [errorMessage, setErrorMessage] = useState("");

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
        jobIdRef.current = resp.name_id;
        startCheckerLoop(jobIdRef.current);
      } else {
        setComplianceCheckState("ERROR");
        setErrorMessage("Verification job not created");
      }
    } catch (e) {
      setComplianceCheckState("ERROR");
      setErrorMessage("Receiver verification failed");
      stopCheckerLoop();
    }
  };
  const checkReceiver = useCallback(async (jobId: number) => {
    // console.log("checkReceiver jobId",jobId)
    try {
      const response = await requestCheckerStatus({
        name_id: jobId,
      } as DbsCheckReceiverJobId);
      const rsp = processResponse(
        response,
      ) as DbsCheckReceiverStatusRequestResponse;

      errorCounterRef.current = 0;
      if (rsp.STATUS === "PENDING") return;
      stopCheckerLoop();

      if (rsp.STATUS === "TRUE") {
        setErrorMessage("");
        setComplianceCheckState("SUCCESS");
        return;
      }

      if (rsp.STATUS === "FAILED") {
        setErrorMessage(t_dbs("verification-failed"));
        setComplianceCheckState("FAIL");
        return;
      }
    } catch (error) {
      errorCounterRef.current = errorCounterRef.current + 1;
      if (errorCounterRef.current > MAX_ERROR_COUNT) {
        setComplianceCheckState("ERROR");
        setErrorMessage("Receiver verification failed");
        stopCheckerLoop();
      }
    }
  }, []);

  const startCheckerLoop = (jobId: number) => {
    stopCheckerLoop();
    intervalRef.current = setInterval(() => {
      checkReceiver(jobId);
    }, CHECK_INTERVAL);
  };

  const stopCheckerLoop = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
      jobIdRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopCheckerLoop();
    };
  }, []);

  useEffect(() => {
    onComplianceStateChange(complianceCheckState);
  }, [complianceCheckState, onComplianceStateChange]);

  const handleToAccountNameChange = (value: string) => {
    const sanitized = value.replace(/[^A-Za-z0-9 \/\-\?\:\(\)\.\,\'\+]/g, ""); //S(35)
    setToAccountName(sanitized);
    onNameChange(sanitized);
    setErrorMessage("");
    if (sanitized.length == 0) setComplianceCheckState("UNINIT");
    else setComplianceCheckState("INIT");
  };

  let complianceInputEndContent: ReactNode = null;

  switch (complianceCheckState) {
    case "UNINIT":
    case "INIT":
      complianceInputEndContent = (
        <SubmitButton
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
      onValueChange={handleToAccountNameChange}
      value={toAccountName}
      endContent={complianceInputEndContent}
      description={<div className="text-danger">{errorMessage}</div>}
      {...props}
    />
  );
}
