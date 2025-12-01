// "use client";

// import { Button } from "@heroui/react";
// import React, { useState } from "react";
// import { useTranslations } from "next-intl";
// import SubtitledData from "@/components/atom/subtitle-data";
// import ProfileChange from "./profile-change";
// import ProfileConfirm from "./profile-confirm";
// import Alert from "@/components/molecules/alert";
// import { userInfoSendCode } from "@/actions/settings";
// import { processResponse } from "@/lib/utils";

// export default function ProfileGetCode(
//     { changePhone, changeEmail, changeMessage }: { changePhone: string; changeEmail: string, changeMessage?: string }
// ) {
//     const t = useTranslations("settings");
//     const inputStyle = { container: "border rounded-md border-default py-xs px-md flex-1 w-full" };
//     const [showProfileChange, setShowProfileChange] = useState(false);
//     const [showProfileConfirm, setShowProfileConfirm] = useState(false);
//     const [error, setError] = useState(undefined as string | undefined);
//     const [verifyType, setVerifyType] = useState("");



//     const handleOnPress = () => {
//         setShowProfileConfirm(true);
//         const verify = changeEmail ? "email" : "phone";
//         setVerifyType(verify);
//         userInfoSendCode(verify, changeEmail, changePhone)
//             .then(resp => {
//                 const response = processResponse(resp)
//                 console.log("response", response)
//                  console.log("response", response.message)
//             })
//             .catch(e => {
//                 if (e instanceof Error) {
//                     setError(e.message);
//                 } else if (!!e) {
//                     setError(e as string);
//                 }
//             })
//     }

//     const cancel = () => {
//         setShowProfileChange(true);
//     }
//     return (
//         <>
//             {showProfileChange ? (<ProfileChange />) : (
//                 showProfileConfirm ? (<ProfileConfirm verifyType={verifyType} />) : (
//                     <div className="p-6 border-1 border-content3 mr-xl flex flex-col gap-2 max-w-[40rem]">
//                         <Alert title={t("note").toUpperCase()}>
//                             {changeMessage}
//                         </Alert>
//                         {changePhone &&
//                             <>
//                                 <SubtitledData reversed classNames={inputStyle} subtitle={t("phone")}>{changePhone}</SubtitledData>
//                                 <input type="hidden" name="customerPhone" value={changePhone} />

//                             </>
//                         }
//                         {changeEmail &&
//                             <>
//                                 <SubtitledData reversed classNames={inputStyle} subtitle={t("email-address")}>{changeEmail}</SubtitledData>
//                                 <input type="hidden" name="customerEmail" value={changeEmail} />
//                             </>

//                         }
//                         <div className="grid grid-cols-2 gap-4">
//                             <Button color="secondary" onPress={cancel}> {t("back")} </Button>
//                             <Button color="primary" onPress={handleOnPress}> {t("get_verification_code")} </Button>
//                         </div>

//                     </div>
//                 )

//             )}

//         </>
//     )
// }

"use client";

import { Button } from "@heroui/react";
import React, { useState } from "react";
import { useTranslations } from "next-intl";
import SubtitledData from "@/components/atom/subtitle-data";
import ProfileChange from "./profile-change";
import ProfileConfirm from "./profile-confirm";
import Alert from "@/components/molecules/alert";
import { userInfoSendCode } from "@/actions/settings";
import { processResponse } from "@/lib/utils";

type Step = "input" | "confirm" | "edit";

export default function ProfileGetCode({
  changePhone,
  changeEmail,
  changeMessage,
}: {
  changePhone: string;
  changeEmail: string;
  changeMessage?: string;
}) {
  const t = useTranslations("settings");
  const [step, setStep] = useState<Step>("input");
  const [error, setError] = useState<string | undefined>();
  const [verifyType, setVerifyType] = useState("");

  const inputStyle = {
    container: "border rounded-md border-default py-xs px-md flex-1 w-full",
  };

  const handleOnPress = async () => {
    const verify = changeEmail ? "email" : "phone";
    setVerifyType(verify);
    setStep("confirm");

    try {
      const resp = await userInfoSendCode(verify, changeEmail, changePhone);
      const response = processResponse(resp);
      console.log("response", response);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const DisplayField = ({ label, value }: { label: string; value: string }) => (
    <>
      <SubtitledData reversed classNames={inputStyle} subtitle={label}>
        {value}
      </SubtitledData>
      <input type="hidden" value={value} />
    </>
  );

  if (step === "edit") return <ProfileChange />;
  if (step === "confirm") return <ProfileConfirm verifyType={verifyType} />;

  return (
    <div className="p-6 border-1 border-content3 mr-xl flex flex-col gap-2 max-w-[40rem]">
      <Alert title={t("note").toUpperCase()}>{changeMessage}</Alert>
      {error && <Alert>{error}</Alert>}
      {changePhone && <DisplayField label={t("phone")} value={changePhone} />}
      {changeEmail && <DisplayField label={t("email-address")} value={changeEmail} />}

      <div className="grid grid-cols-2 gap-4">
        <Button color="secondary" onPress={() => setStep("edit")}>
          {t("back")}
        </Button>
        <Button color="primary" onPress={handleOnPress}>
          {t("get_verification_code")}
        </Button>
      </div>
    </div>
  );
}
