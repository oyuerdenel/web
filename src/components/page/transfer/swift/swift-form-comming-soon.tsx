"use client";
import { ReactNode, useCallback, useEffect, useState } from "react";
import {
  Account,

} from "@/lib/data/types";
import { Image, SelectProps, } from "@heroui/react";
import { useTranslations } from "next-intl";
import Separator from "@/components/atom/separator";
import { requestSwiftInternational, SendMoneySwiftResponse } from "@/actions/transfer/swift";
import { BogdResponse } from "@/types";
import { BogdError, processResponse, ErrorCode } from "@/lib/utils";
import ConfirmOtpModal from "@/components/organism/confirm-otp-modal";
import Section from "../../transfer-section";
import SectionHeader from "../transfer-section-header";
import { SwiftFormData, SwiftFormSchema } from "@/types/transfer";
import z from 'zod';
import { toast } from "sonner";
import ResponseModal, { ResponseFailed, ResponseSuccess } from "@/components/modal/response";
import StepOne from "./swift-step-one";
import StepTwo from "./swift-step-two";
import StepThree from "./swift-step-three";
import Stepper from "./test";


const initialState: BogdResponse<any> = {
  error: null,
  data: null,
};

const initialFormData = {
  senderAccount: '',
  sendersName: '',
  sendersPhone: '',
  sendersEmail: '',
  sendersAddress: '',
  bankName: '',
  bankAddress: '',
  swiftCode: '',
  accountNo: '',
  receiversName: '',
  receiversAddress: '',
  bankCode: '',
  bankBranch: '',
  country: '',
  feeMethod: 0,
  transferAmount: 0,
  transactionDate: '',
  transactionNote: '',
  generalPurpose: '',
  subPurpose: '',
  fromCurrCode: '',
  intermediary_bank_name: '',
  intermediary_bank_address: '',
  intermediary_swift_code: '',
  intermediary_bank_code: '',
  intermediary_bank_accNumber: '',
};

export default function SwiftForm({
  defaultAccount,
  onSelectionChange,
}: Omit<SelectProps, "children"> & {
  value?: string
  defaultAccount?: string;

}
) {
  const t = useTranslations("transfer");
  const [errors, setErrors] = useState<ZodError[] | undefined>(undefined);
  const [selectedAcct, setSelectedAcct] = useState(
    undefined as Account | undefined
  );

  const [isOpen, setIsOpen] = useState(false);
  const [errorFormResponse, setErrorFormResponse] = useState("");
  const [success, setSuccess] = useState(false);
  const [isOpenResultModal, setIsOpenResultModal] = useState(false);
  const [successResponse, setSuccessResponse] = useState("");
  const [formData, setFormData] = useState(initialFormData);
  const [currentStep, setCurrentStep] = useState(1);
  const [currentStepCheck, setCurrentStepCheck] = useState(0);
  const [isStepValid, setIsStepValid] = useState([false, false, false]);
  const steps = ["Алхам 1", "Алхам 2", "Алхам 3"];
  // const prevStep = () => setCurrentStep(prev => prev - 1);
  // const nextStep = () => {
  //   setCurrentStep(prev => prev + 1);
  // }


  //ashiglana : const nextStep = (formData: SwiftFormData)
  const nextStep = () => {
    setCurrentStep(prev => prev + 1);
    setCurrentStepCheck((prev) => Math.min(prev + 1, steps.length - 1));
  };

  const prevStep = () => {
    setCurrentStep(prev => prev - 1);
    setCurrentStepCheck((prev) => Math.max(prev - 1, 0));
  };

  const handleOnPress = () => {
    console.log("formData:", JSON.parse(JSON.stringify(formData)));
    const parse = SwiftFormSchema.safeParse({
      formData: {
        ...formData,
        transferAmount: Number(formData.transferAmount)

      }
    });
    if (!parse.success) {
      console.log("Form validation failed:", parse.error.errors);
      setErrors(parse.error.errors as ZodError[])
    }
    else {
      console.log("Form is valid");
      setCurrentStep(prev => prev + 1)
    }
  }

  const handleReset = () => {
    setFormData(initialFormData);
    setSelectedAcct(undefined);

  };

  const handleSend = (password: string, otp?: string) => {
    // setSending(true);
    const body = {
      password: password || otp,
      sender_phone: formData.sendersPhone, //zuv
      curr_code: formData.fromCurrCode, //zuv
      rbank_swift: formData.swiftCode, //zuv
      purpose: formData.generalPurpose, // ner avaad bn id avna
      description: formData.transactionNote, //zuv
      sender_name: formData.sendersName,//zuv
      ruser_address: formData.receiversAddress,//zuv
      rbank_name: formData.bankName,//zuv
      sender_email: formData.sendersEmail, //zuv
      amount: formData.transferAmount,//zuv
      ruser_name: formData.receiversName,//zuv
      transfer_date: formData.transactionDate, //zuv
      rbank_address: formData.bankAddress, //zuv
      country_code: formData.country,//ner yvaad bn code yvuul
      sender_address: formData.sendersAddress,//zuv
      ruser_account: formData.accountNo,//zuv
      sender_account: formData.senderAccount,//zuv
      charges: formData.feeMethod,// string ner bish id too
      rbank_branch: formData.bankBranch,
      rbank_code: formData.bankCode,
      ibank_swift: formData.intermediary_swift_code,
      ibank_code: formData.intermediary_bank_code,
      ibank_name: formData.intermediary_bank_name,
      ibank_iban: formData.intermediary_bank_accNumber,
      ibank_address: formData.intermediary_bank_address,
    };

    // @ts-ignore
    (requestSwiftInternational(body) as Promise<BogdResponse<SendMoneySwiftResponse>>)
      .then((data) => {
        const rsp = processResponse(data) as SendMoneySwiftResponse;
        // setSuccessResponse(rsp.message);
        // setIsOpen(false);
        setSuccess(true);
        setIsOpenResultModal(true);
        handleReset();

      }).catch((e) => {
        if (e instanceof BogdError && e.code === ErrorCode.ValidationError) {
          setErrors(e.data);
          // setIsOpen(false);
        }
        else if (e instanceof Error) {
          setErrorFormResponse(e.message);
          toast.error(e.message);
        } else if (!!e) {
          setErrorFormResponse(e as string);
          toast.error(e as string);
        }
      })
    // .finally(() => {
    //   setSending(false);
    // });
  }
  const handleConfirmModalClose = () => {
    setIsOpen(false);
  }

  const renderStep = () => {

    switch (currentStep) {
      case 1:
        //data={data} urgeljlel bii
        return <StepOne nextStep={nextStep}/>;
      case 2:
        return <StepTwo nextStep={nextStep} prevStep={prevStep} />;
      case 3:
        return <StepThree nextStep={nextStep} prevStep={prevStep} />;
      default:
        return null;
    }
  }

  return (
    <div className="flex flex-row gap-md justify-center">
      <div className="w-[36rem]">
        <div className="flex flex-col gap-sm">
          {/* <div className="w-full max-w-xl mx-auto p-6">
            <div className="relative flex justify-between items-center mb-10">
              <div className="absolute top-1/2 left-0 w-full h-xxs bg-gray-300 z-0 transform -translate-y-1/2"></div>
              {steps.map((label, index) => (
                <div key={index} className="relative z-10 flex flex-col  items-center flex-1">
                  <div
                    className={`rounded-full w-10 h-10 mt-6 flex items-center justify-center text-sm font-bold border-2 transition-colors duration-300
                      ${index === currentStepCheck
                              ? "bg-gray-300 text-white border-gray-300"
                              : isStepValid[index]
                                ? "bg-green-500 text-white border-green-500"
                                : "bg-white text-gray-600 border-gray-400"
                            }`}
                        >
                    {index + 1}
                  </div>
                  <span className="mt-2 text-sm text-center">{label}</span>
                </div>
              ))}
            </div>
          </div> */}
          {/* <Stepper /> */}

          {/* <Steps currentStep={currentStep} />    step check-iig enuugeer ashiglaj hiine*/} 
          {renderStep()}
        </div>
        <ConfirmOtpModal
          isOpen={isOpen}
          onClose={handleConfirmModalClose}
          onSubmit={handleSend}>
          <div className="flex flex-col gap-md rounded border-1 p-lg border-content4 bg-content1">
            <Section>
              <SectionHeader>{t("outgoing-account")}</SectionHeader>
              <Panel>
                <Subtitle>{t("outgoing-account")}</Subtitle>
                <Title>{formData.senderAccount}</Title>
              </Panel>
            </Section>
            <Separator />
            <Section>
              <SectionHeader>{t("receiver-bank-information")}</SectionHeader>
              <Panel>
                <Subtitle>{t("bank-name")}</Subtitle>
                <Title>{formData.bankName}</Title>
              </Panel>
              <Panel>
                <Subtitle>{t("account-no")}</Subtitle>
                <Title>{formData.accountNo}</Title>
              </Panel>
              <Panel>
                <Subtitle>{t("swift-code")}</Subtitle>
                <Title>{formData.swiftCode}</Title>
              </Panel>
            </Section>
            <Separator />
            <Section>
              <SectionHeader>{t("receiver")}</SectionHeader>
              <Panel>
                <Subtitle>{t("receivers-name")}</Subtitle>
                <Title>v{formData.receiversName}</Title>
              </Panel>
              <Panel>
                <Subtitle>{t("ticket.transfer-amount")}</Subtitle>
                <Title>{formData.transferAmount}</Title>
              </Panel>
              <Panel>
                <Subtitle>{t("amount-note")}</Subtitle>
                <Title>{formData.transactionNote}</Title>
              </Panel>
            </Section>
          </div>
        </ConfirmOtpModal>
        <ResponseModal
          size="sm"
          isOpen={isOpenResultModal}
          success={success}
          onClose={() => {
            setIsOpenResultModal(false)
          }}>
          {success && (
            <ResponseSuccess
              title={t("success")}
            >
              <div>
                {successResponse}
              </div>
            </ResponseSuccess>
          )}
          {!success && (
            <ResponseFailed title={t("failed")}>{errorFormResponse}</ResponseFailed>
          )}
        </ResponseModal>
      </div>
    </div>
  )
}

// function Steps({step} :{step: number}) {
//   return <>
//     <Step step={1} isCurrent={step === 1} />
//     <Step step={2} isCurrent={step === 2} />
//     <Step step={3} isCurrent={step === 3} />
//   </>
// }

type ZodError = {
  code: string;
  minimum: number;
  type: string;
  inclusive: boolean;
  exact: boolean;
  message: string;
  path: string[];
};

function Subtitle({ children }: { children: ReactNode }) {
  return (
    <span className="text-content6 text-sm font-medium">
      {children || "\u00A0"}
    </span>
  );
}
function Panel({
  children,
  className = "",
  imgSrc,
}: {
  children: ReactNode;
  className?: string;
  imgSrc?: string;
}) {
  return (
    <div
      className={`flex flex-row px-md py-sm border rounded-lg border-content4 gap-sm items-center ${className}`}
    >
      {imgSrc && (
        <Image alt={imgSrc} className="w-6 h-6 object-contain" src={imgSrc} />
      )}
      <div className="flex-col flex">{children}</div>
    </div>
  );
}
function Title({ children }: { children: ReactNode }) {
  return <span className="font-semibold">{children || "\u00A0"}</span>;
}


