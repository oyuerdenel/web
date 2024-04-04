"use client";

import React, { useEffect, useState } from "react";
import { SignInResponse, signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { FiEyeOff, FiEye } from "react-icons/fi";

import Link from "next/link";
import Input from "@/components/atom/input";
import Button from "@/components/atom/button";
import { Switch } from "@nextui-org/react";

import { getSessionExpiresAt, getClientSession } from "@/actions/security";
import ConfirmationChannelChoiceForm from "./choice-form";
import ConfirmCodeForm from "./confirm-code-form";
import { useAuth } from "@/components/context/auth";
import { useTranslations } from "next-intl";
import { useCookies } from "react-cookie";

export default function LoginForm({ searchParams }: { searchParams: any }) {
  const t = useTranslations("security");
  var errorMessage: string = "";
  var router = useRouter();
  var { setCountdownDate } = useAuth();

  const [cookies, setCookie] = useCookies(["isCorporate", "roles"]);
  useEffect(() => {
    setCookie("isCorporate", false, { path: "/", sameSite: "strict" });
    setCookie("roles", [], { path: "/", sameSite: "strict" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [show2FA, setShow2FA] = useState(null as object | null);
  const [vId, setVId] = useState("");
  const [corpLogin, setCorpLogin] = useState(false);
  const handleConfirmCodeSuccess = async (rememberThisDevice?: boolean) => {
    const rsp = await signIn("2fa_credentials", {
      vid: vId,
      saveDevice: rememberThisDevice,
      redirect: false,
    });

    if (!rsp?.ok) {
      if (rsp === undefined) {
        console.log("undefined response");
      }
      const { error } = rsp as SignInResponse;
      if (!error) {
        console.log("no error message");
      }

      try {
        const jsonError = JSON.parse(error as string);
        // @TODO in any other case
        console.log("jsonError: ", jsonError);
      } catch (e) {
        if (e instanceof SyntaxError) {
          // @TODO in case not json error
          console.log("json parse: ", error);
        } else {
          console.log("unknown error: ", e);
        }
      }
      return false;
    }

    const exp = await getSessionExpiresAt();
    setCountdownDate(exp * 1000);
    if (Object.prototype.hasOwnProperty.call(searchParams, "callbackUrl")) {
      router.replace(searchParams.callbackUrl);
    } else {
      router.replace("/accounts");
    }
    console.log("2fa_credentials rsp: ", rsp);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const formData = new FormData(e.target as HTMLFormElement);
      var object = {} as {
        [key: string]: any;
      };
      formData.forEach(function (value, key) {
        object[key] = value;
      });

      const rsp = await signIn(corpLogin ? "corp_credentials" : "credentials", {
        ...object,
        redirect: false,
      });

      if (!rsp?.ok) {
        if (rsp === undefined) {
          console.log("undefined response");
        }
        const { error } = rsp as SignInResponse;
        if (!error) {
          console.log("no error message");
        }

        try {
          const jsonError = JSON.parse(error as string);
          // @TODO in any other case
          console.log("jsonError: ", jsonError);
        } catch (e) {
          if (e instanceof SyntaxError) {
            // @TODO in case not json error
            console.log("json parse: ", error);
          } else {
            console.log("unknown error: ", e);
          }
        }
        return false;
      }
    } catch (error: any) {
      console.log("error", error);
      errorMessage = error.message;
    }

    const clientSession = await getClientSession();
    const { user, roles, exp } = clientSession;

    if (!roles) return false;

    setCookie("roles", roles, { path: "/", sameSite: "strict" });
    if (roles.indexOf("CORPORATE") > -1) {
      setCookie("isCorporate", true, { path: "/", sameSite: "strict" });
    }

    if (roles.indexOf("ROLE_RESET_PWD") > -1) router.push("/reset-password");
    else if (roles.indexOf("ROLE_NEW_DEVICE") > -1) setShow2FA(user as object);
    else {
      setCountdownDate(exp * 1000);
      if (Object.prototype.hasOwnProperty.call(searchParams, "callbackUrl")) {
        router.replace(searchParams.callbackUrl);
      } else {
        router.replace("/accounts");
      }
    }
    return false;
  };

  // Нууц үг оруулах input хэсгийн нууц үг харуулах нүдэн дээр дарах action утга
  const [isVisible, setIsVisible] = React.useState(false);
  const toggleVisibility = () => setIsVisible(!isVisible);

  return (
    <div>
      <div>
        <h3>{t("login")}</h3>
        <form onSubmit={handleSubmit} style={{ width: "100%" }}>
          Corp Login:{" "}
          <Switch
            isSelected={corpLogin}
            onValueChange={(isSelected) => setCorpLogin(isSelected)}
          />
          <div className="flex w-full flex-wrap md:flex-row p-3 ">
            <Input
              isRequired
              type="text"
              name="username"
              label={t("username")}
              fullWidth
              className="mb-3"
            />
            {/* <FormErrorMessage>{email === '' ? 'Email is requi#319795' : 'Invalid email'}</FormErrorMessage> */}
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
                    <FiEye className="text-2xl text-default-400 pointer-events-none" />
                  ) : (
                    <FiEyeOff className="text-2xl text-default-400 pointer-events-none" />
                  )}
                </button>
              }
            />
          </div>
          <div className="p-3">
            <Button color={"secondary"}>
              <Link href="forgot-password">{t("forgot-password")}</Link>
            </Button>
          </div>
          <div>
            <Button fullWidth type="submit" color={"primary"}>
              {t("login")}
            </Button>
          </div>
        </form>
      </div>

      {show2FA && (
        <div>
          <ConfirmationChannelChoiceForm
            onSuccess={(resp: any) => {
              setVId(resp.v_id);
            }}
            userData={show2FA}
          />
          <ConfirmCodeForm vId={vId} onSuccess={handleConfirmCodeSuccess} />
        </div>
      )}

      {!!errorMessage && (
        <div
          className="flex h-8 items-end space-x-1"
          aria-live="polite"
          aria-atomic="true"
        >
          !<p className="text-sm text-red-500">{errorMessage}</p>
        </div>
      )}
    </div>
  );
}
