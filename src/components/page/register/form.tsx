"use client";

import { register } from "@/actions/public";
import BackButton from "@/components/atom/back-button";
import { emailRegex, regNoRegex } from "@/lib/utils";
import { processResponse } from "@/lib/utils/client";
import { Alert, Button, Input, Link } from "@heroui/react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useDebounce } from "use-debounce";

export default function RegistrationForm() {
  const t = useTranslations("registration")
  const [username, setUsername] = useState("");
  const [regNo, setRegNo] = useState("");
  const [email, setEmail] = useState("");
  const [debouncedEmail] = useDebounce(email, 450);
  const [debouncedRegNo] = useDebounce(regNo, 450);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState(undefined as string | undefined)
  const [message, setMessage] = useState(undefined as string | undefined)

  const [emailValid, setEmailValid] = useState(true);
  const [regNoValid, setRegNoValid] = useState(true);

  const handleFormSubmit = () => {

    setLoading(true);
    setMessage(undefined);
    setError(undefined);
    register(username, regNo, email)
      .then(rsp => {
        const response = processResponse(rsp)

        setMessage(response.message);
      })
      .catch(e => {
        if (e instanceof Error) {
          setError(e.message);
        } else if (!!e) {
          setError(e as string);
        }
      })
      .finally(() => {
        setLoading(false);
      })
  }

  useEffect(() => {
    if (debouncedRegNo) {
      setRegNoValid(regNoRegex.test(debouncedRegNo))
    } else {
      setRegNoValid(true);
    }

  }, [debouncedRegNo]);


  useEffect(() => {
    if (debouncedEmail) {
      setEmailValid(emailRegex.test(debouncedEmail))
    } else {
      setEmailValid(true);
    }
  }, [debouncedEmail]);



  return <>
    <div>{t("registration")}</div>
    <Input
      isRequired
      label={t('username')}
      name="username"
      value={username}
      onValueChange={setUsername}
    />
    <Input
      isRequired
      label={t('reg-number')}
      name="regNo"
      value={regNo}
      onValueChange={setRegNo}
      isInvalid={!regNoValid}
      errorMessage={t("invalid-reg-no")}
    />
    <Input
      isRequired
      label={t('email')}
      name="email"
      value={email}
      onValueChange={setEmail}
      isInvalid={!emailValid}
      errorMessage={t("invalid-email")}
    />
    {message &&
      <Alert color="success" endContent={
        <Button as={Link} color="success" size="sm" variant="flat" href={"/login"}>
          {t("login")}
        </Button>
      }>
        {message}
      </Alert>}
    {error &&
      <Alert color="danger" endContent={
        <Button as={Link} color="danger" size="sm" variant="flat" href={"/login"}>
          {t("login")}
        </Button>
      }>
        {error}
      </Alert>}
    <div className="flex flex-row gap-sm justify-stretch">
      <BackButton className="flex-1">
        {t("back")}
      </BackButton>
      <Button
        className="flex-1"
        isDisabled={!username || !regNo || !email || !emailValid || !regNoValid}
        color="primary"
        onPress={handleFormSubmit}
        isLoading={loading}
      >{t("continue")}</Button>
    </div>
  </>;
}