"use client";

import { register } from "@/actions/public";
import BackButton from "@/components/atom/back-button";
import Logo from "@/components/atom/logo";
import { emailRegex, regNoRegex } from "@/lib/utils";
import { processResponse } from "@/lib/utils/client";
import { Alert, Button, Card, CardBody, CardHeader, Input, Link } from "@heroui/react";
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
    <div className="flex flex-col justify-center items-center gap-5 mt-10 min-w-min">
      <Card className="bg-background p-6 rounded-md">
        <CardHeader className="flex items-center justify-center my-6">
          <Logo />
        </CardHeader>
        <CardBody>
          <div className="flex w-full flex-wrap md:flex-row  gap-2 shadow-medium rounded-md p-8">
            <div className="m-2">{t("registration")}</div>
            <Input
              isRequired
              label={t('username')}
              size="sm"
              name="username"
              value={username}
              onValueChange={setUsername}
            />
            <Input
              isRequired
              label={t('reg-number')}
              size="sm"
              name="regNo"
              value={regNo}
              onValueChange={setRegNo}
              isInvalid={!regNoValid}
              errorMessage={t("invalid-reg-no")}
            />
            <Input
              isRequired
              label={t('email')}
              size="sm"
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
            <div className="flex flex-col gap-sm justify-stretch w-full">
              <BackButton className="mt-4">
                {t("back")}
              </BackButton>
              <Button
                isDisabled={!username || !regNo || !email || !emailValid || !regNoValid}
                color="primary"
                onPress={handleFormSubmit}
                isLoading={loading}
              >{t("continue")}</Button>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  </>;
}