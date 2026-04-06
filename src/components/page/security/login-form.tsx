"use client";

import React, { useEffect, useState } from "react";
import { SignInResponse, signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { TbEyeCheck, TbEyeOff } from "react-icons/tb";

import Link from "next/link";
import Input from "@/components/atom/input";

import { getSessionExpiresAt, getClientSession } from "@/actions/security";
import ConfirmationChannelChoiceForm from "./choice-form";
import ConfirmCodeForm from "./confirm-code-form";
import { useAuth } from "@/components/context/auth";
import { useTranslations } from "next-intl";
import { useCookies } from "react-cookie";
import { SubmitButton } from "@/components/atom";
import { useTheme } from "next-themes";
import { TokenTimer } from "@/components/molecules";
import { Button } from "@heroui/react";
import ConfirmCodeForms from "./confirm-code";

const isProd = process.env.NEXTAUTH_URL?.startsWith("https://") ?? false;
const defaultCallbackUrl = "/accounts";

export default function LoginForm({
  searchParams,
  isCorpLogin,
  onFlip,
}: {
  searchParams: any;
  isCorpLogin: boolean;
  onFlip?: () => void;
}) {
  const t = useTranslations("security");
  var [errorMessage, setErrorMessage] = useState("");
  var router = useRouter();
  var { setCountdownDate } = useAuth();
  const { theme, setTheme } = useTheme();

  const themeColor = theme?.split("-")[1] || "light";
  const [loading, setLoading] = useState(false);

  const [cookies, setCookie] = useCookies(["isCorporate", "roles"]);
  useEffect(() => {
    if(setCookie) {
      setCookie("isCorporate", false, { path: "/", secure: isProd, sameSite: "lax" });
      setCookie("roles", [], { path: "/", secure: isProd, sameSite: "lax" });
    }
  }, [setCookie]);
  const [show2FA, setShow2FA] = useState(null as object | null);
  const [vId, setVId] = useState("");
  const handleConfirmCodeSuccess = async (rememberThisDevice?: boolean) => {
    const rsp = await signIn("2fa_credentials", {
      vid: vId,
      saveDevice: rememberThisDevice,
      redirect: false,
    });

    if (!rsp?.ok) {
      if (rsp === undefined) {
        // console.log("undefined response");
      }
      const { error } = rsp as SignInResponse;
      if (!error) {
        // console.log("no error message");
      }

      try {
        const jsonError = JSON.parse(error as string);
        // @TODO in any other case
        // console.log("jsonError: ", jsonError);
        setErrorMessage(jsonError.message);
      } catch (e) {
        if (e instanceof SyntaxError) {
          // @TODO in case not json error
          // console.log("json parse: ", error);
        } else {
          // console.log("unknown error: ", e);
          setErrorMessage(e as string);
        }
      }
      return false;
    }

    const exp = await getSessionExpiresAt();
    setCountdownDate(exp * 1000);
    // router.replace(defaultCallbackUrl);

    window.location.href = defaultCallbackUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      const formData = new FormData(e.target as HTMLFormElement);
      var object = {} as {
        [key: string]: any;
      };
      formData.forEach(function (value, key) {
        object[key] = value;
      });

      let rsp: SignInResponse | undefined;
      try {
        rsp = await signIn(
          isCorpLogin ? "corp_credentials" : "credentials",
          {
            ...object,
            callbackUrl: defaultCallbackUrl,
            redirect: false,
          }
        );
      } catch (e) {
        // eslint-disable-next-line no-console
        // console.error("signIn error: ", e);
        if (e instanceof Error) {
          setErrorMessage(e.message);
        } else {
          setErrorMessage("Unknown error: " + e);
        }
        setLoading(false);
        return false;
      }

      if (!rsp?.ok) {
        if (rsp === undefined) {
          // eslint-disable-next-line no-console
          // console.log("undefined response");
        }
        const { error } = rsp as SignInResponse;
        if (!error) {
          // eslint-disable-next-line no-console
          // console.log("no error message");
        }

        try {
          const jsonError = JSON.parse(error as string);
          setErrorMessage(jsonError.message);
          // @TODO in any other case
        } catch (e) {
          if (e instanceof SyntaxError) {
          // eslint-disable-next-line no-console
          // console.log("json parse error: ", error);
          } else {
          // eslint-disable-next-line no-console
          // console.log("unknown error: ", e);
          }
        }
        setLoading(false);
        return false;
      }

      // eslint-disable-next-line no-console
      // console.log("Login successful, fetching session...");

      const clientSession = await getClientSession();
      const { user, roles, exp } = clientSession;

      if (!roles) {
        // eslint-disable-next-line no-console
        // console.error("No roles found in session");

        setErrorMessage("No roles found in session");
        setLoading(false);
        return false;
      }

      setCookie("roles", roles, { path: "/", secure: isProd, sameSite: "lax" });
      if (roles.indexOf("CORPORATE") > -1) {
        setCookie("isCorporate", true, { path: "/", secure: isProd, sameSite: "lax" });
        setTheme("corp-" + themeColor);
      } else {
        setTheme("citizen-" + themeColor);
      }

      if (roles.indexOf("ROLE_RESET_PWD") > -1) {
        // eslint-disable-next-line no-console
        // console.log("Password reset required, redirecting to reset password page");

        window.location.href = "/reset-password";
        // router.push("/reset-password");
        setLoading(false);
      }
      else if (roles.indexOf("ROLE_NEW_DEVICE") > -1) {
        // eslint-disable-next-line no-console
        // console.log("New device detected, showing 2FA form");
        setCountdownDate(exp * 1000);
        setShow2FA(user as object);
        setErrorMessage(""); // Clear any previous error messages
        setLoading(false);
      } else {
        // eslint-disable-next-line no-console
        // console.log("Login successful, user: ", user);
        setCountdownDate(exp * 1000);

        // router.refresh();
        // router.push(defaultCallbackUrl);
        window.location.href = defaultCallbackUrl;
        setLoading(false);
      }
      return false;
    } catch (error: any) {
      // eslint-disable-next-line no-console
      // console.error("Login process error: ", error);
      setErrorMessage(error.message || "An error occurred during login");
      setLoading(false);
      return false;
    }
  };

  // Нууц үг оруулах input хэсгийн нууц үг харуулах нүдэн дээр дарах action утга
  const [isVisible, setIsVisible] = React.useState(false);
  const toggleVisibility = () => setIsVisible(!isVisible);

  /**
   * @todo browser autofill хийхээр утга оруулсан гэж танихгүй байна. Input дээр label, value 2 нь ойрхон гараад байгаа.
  */

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="ml-3">{t("login")}</h2>
      </div>

      {!show2FA && (
        <form onSubmit={handleSubmit} style={{ width: "100%" }}>
          <div className="flex w-full flex-wrap md:flex-row p-3 ">
            <Input
              isRequired
              type="text"
              name="username"
              label={t("username")}
              fullWidth
              className="mb-3"
              autoComplete="username"
            />
            <Input
              isRequired
              type={isVisible ? "text" : "password"}
              name="password"
              label={t("password")}
              fullWidth
              endContent={
                <button
                  className="focus:outline-none"
                  type="button"
                  onClick={toggleVisibility}
                >
                  {isVisible ? (
                    <TbEyeOff className="text-xl text-default-400 pointer-events-none" />
                  ) : (
                    <TbEyeCheck className="text-xl text-default-400 pointer-events-none" />
                  )}
                </button>
              }
            />
          </div>
          <div className="p-3 mb-4">
            <button
              type="button"
              onClick={onFlip}
              className="float-right text-sm hover:underline">
              {t("forgot-password")}
            </button>
          </div>
          <div >
            <SubmitButton fullWidth color={"primary"} isLoading={loading}>
              {t("login")}
            </SubmitButton>
          </div>
          <div>
            <Button fullWidth color={"secondary"} className="mt-2" as={Link} href="/register">
              {t("sign-up")}
            </Button>
          </div>
        </form>
      )}

      {show2FA && (
        <div className="p-3">
           {/* <TokenTimer
            disableRefresh
            onComplete={() => {
              setShow2FA(null);
            }}
          /> */}
          {/*<ConfirmationChannelChoiceForm
            hideCancel
            onSuccess={(resp: any) => {
              setVId(resp.v_id);
            }}
            userData={show2FA}
            onError={() => {
              setShow2FA(null);
            }}
          />
          <ConfirmCodeForm
            vId={vId}
            onSuccess={handleConfirmCodeSuccess}
            onCancel={() => {
              setShow2FA(null);
            }}
          /> */}

          <ConfirmCodeForms
            vId={vId}
            userData={show2FA}
            onSendSuccess={(resp: any) => setVId(resp.v_id)}
            onConfirmSuccess={handleConfirmCodeSuccess}
            onCancel={() => setShow2FA(null)}
          />
        </div>
      )}

      {!!errorMessage && (
        <div
          className="flex h-8 items-end space-x-1"
          aria-live="polite"
          aria-atomic="true"
        >
          <p className="text-red-500">{errorMessage}</p>
        </div>
      )}
    </div>
  );
}
