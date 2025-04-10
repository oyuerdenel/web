"use client"
import { fetchExchangeRates } from "@/actions/public";
import { camIban, customerName } from "@/actions/transfer";
import { Input } from "@/components/atom";
import SubtitledData from "@/components/atom/subtitle-data";
import { AccountSelect } from "@/components/page/transfer";
import { Account, Bank, ExchangeRate } from "@/lib/data/types";
import { formatNumber, toNumber } from "@/lib/utils";
import { processResponse } from "@/lib/utils/client";
import { formatters } from "date-fns";
import { useFormatter, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
const ibanRegex = /^[A-Z]{2}[0-9]{18}$/;
export function confirmIban(value: string) {
  if (!ibanRegex.test(value)) return false;

  const rearranged = value.slice(4) + value.slice(0, 4);
  const numericIBAN = rearranged.replace(/[A-Z]/g, (char: string) =>
    (char.charCodeAt(0) - 55).toString()
  );
  const remainder = BigInt(numericIBAN) % 97n;
  return remainder === 1n;
}
export { ibanRegex };
export default function TicketRequestPage({
  exrates,
}: {
  exrates?: Array<ExchangeRate>;
}){
    const format = useFormatter();
    const t = useTranslations("statement");
    const [errors, setErrors] = useState(undefined as ZodError[] | undefined);
    const [selectedAcct, setSelectedAcct] = useState(
        undefined as Account | undefined
    );

    const [fromAccount, setFromAccount] = useState(
      ("" as string)
    );
    const [fromCurrCode, setFromCurrCode] = useState(
      ("" as string)
    );
    const [fromAmount, setFromAmount] = useState(0);
    const [fromRate, setFromRate] = useState(0);
    const [toAccount, setToAccount]=useState(
      ("" as string)
    );
    const [toCurrCode, setToCurrCode] = useState(
      ("" as string)
    );
    const [toAmount, setToAmount] = useState(0);
    const [toRate, setToRate] = useState(0);


    const [iban, setIban] = useState(("" as string));
    const [isLoading, setIsLoading] = useState(false);
    const [isIbanLoading, setIsIbanLoading] = useState(false);
    const [selectedBank, setSelectedBank] = useState(
        undefined as Bank | undefined
    );
    const [accountNo, setAccountNo] = useState(
        ("" as string)
    );
    const [receiveCurr, setReceiveCurr] = useState(
      ("" as string)
    );
    const [selectedCurrency, setSelectedCurrency] = useState(
      null as ExchangeRate | null
    );
    const [banks, setBanks] = useState(undefined as Bank[] | undefined);
    const [toAccountName, setToAccountName] = useState({ unmasked: "", masked: "" });
    const formatter = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    const [rates, setRates] = useState([] as ExchangeRate[]);
    useEffect(() => {
      if (!exrates) {
        fetchExchangeRates().then((rsp) => {
          setRates(processResponse(rsp));
        });
      } else {
        setRates(exrates);
      }
      // eslint-disable-next-line
    }, []);

    const handleChangeCur = (value: string) => {
  
      value = value.replaceAll(",", "");
      value = value.replaceAll(" ", "");
      value = value == "" ? "0" : value;
      // setSellMNT(formatter.format(+value * sellRate));
    };
    const handleFromAmount = (value: string) => {
      
    }
    const handleAccountChange = (value: string) => {
      const _iban = "MN" + value;
      setIban(_iban.toUpperCase());
      if (confirmIban(_iban)) {
        setIsIbanLoading(true);
        setIsLoading(true);
        customerName(_iban)
          .then(rsp => {
            if (rsp) {
              setToCurrCode(rsp.curr_code);
              setToAccountName({ unmasked: rsp.customer_name, masked: rsp.customer_name });
              const value = rates.find((rates)=>(
                (rates.curr_code) === rsp.curr_code
              ));
              setSelectedCurrency(value || null);
            } else {
              setToCurrCode("");
              setToAccountName({ unmasked: "", masked: "" });
            }
          })
          .finally(() => {
            setIsLoading(false);
            setIsIbanLoading(false);
          });
        
      } else {
        setAccountNo("");
        setToAccountName({ unmasked: "", masked: "" });
        setSelectedBank(undefined);
      }
    }
    return(
      <div className="basis-2/3 bg-white p-md">
          <div className="pb-md font-bold text-lg">
              Валютын хэлцэл
          </div>
          <div className="flex flex-row gap-md">
              <div className="basis-1/2">
                  <div className="pb-sm">Зарах тал</div>
                  <AccountSelect
                      isRequired
                      aria-label={t("account")}
                      name="send_account_no"
                      errorMessage={
                          getError("account", errors) ? t("choose-account") : undefined
                      }
                      onSelectionChange={(accts) => {
                          setErrors(removeError("account", errors));
                          if (accts.length > 0) setSelectedAcct(accts[0]);
                          else setSelectedAcct(undefined);
                      }}
                      isInvalid={!!getError("account", errors)}
                      selectedKeys={
                          selectedAcct
                            ? new Set([selectedAcct.account_no] as string[])
                            : []
                        }
                      useFilter={false}
                      className="w-[22rem]"
                  />
                  <Input
                      isDisabled
                      label={t("available-balance")}
                      value={
                          formatNumber(selectedAcct?.avail_balance ?? 0) +
                          ` ${selectedAcct?.currency ?? ""}`
                      }
                      classNames={{
                          base: "flex-none w-32",
                      }}
                      />
              </div>
              <div className="basis-1/2">
                  <div>Авах тал</div>
                  <Input
                      startContent={<div className="pointer-events-none flex items-center">
                      <span className="text-default-400 text-small">MN</span>
                      </div>}
                      placeholder="000000000000000000"
                      name="iban"
                      label="IBAN"
                      isInvalid={!!iban && !confirmIban(iban)}
                      value={iban.replace(/^[a-zA-Z]{2}/g, '')}
                      onValueChange={handleAccountChange}
                      isRequired={false}
                      errorMessage={t("invalid-iban")}
                  />
                  <SubtitledData reversed subtitle={t("currency")}>{receiveCurr}</SubtitledData>
                    <input type="hidden" name="currency" value={receiveCurr} />
                  <SubtitledData reversed subtitle={t("receivers-account-name")}>{toAccountName.masked}</SubtitledData>

                  <div className="flex flex-row">
                    <div className="basis-1/2">
                      <div>
                        <Input
                          onValueChange={handleFromAmount}
                        />
                      </div>
                      <div>
                        from rate
                        
                      </div>
                    </div>
                    <div className="basis-1/2">
                      <div>
                        selectedCurrency:{selectedCurrency?.cash_sell}
                        selectedCurrency:{selectedCurrency?.cash_sell}
                        selectedCurrency:{selectedCurrency?.cash_sell}
                      </div>
                      <div>
                        {/* <Input
                          classNames={{ input: "text-end" }}
                          value={
                            format.number(toNumber(buyCur), {
                              maximumFractionDigits: 2,
                            }) + (buyCur.endsWith(".") ? "." : "")
                          }
                          onValueChange={handleChangeCur}
                          endContent={
                            selectedCurrency?.curr_code && (
                              <div className="pointer-events-none flex items-center">
                                <span className="text-default-600 text-small text-nowrap">
                                  {selectedCurrency?.curr_code}
                                </span>
                              </div>
                            )
                          }
                        /> */}
                      </div>
                    </div>
                  </div>
              </div>
          </div>
      </div>
    )
}
type ZodError = {
    code: string;
    minimum: number;
    type: string;
    inclusive: boolean;
    exact: boolean;
    message: string;
    path: string[];
  };
  
  function getError(name: string, errors: ZodError[] | undefined) {
    if (!errors) return undefined;
    return errors.find((error) => error.path.indexOf(name) > -1);
  }
  function removeError(name: string, errors: ZodError[] | undefined) {
    if (!errors) return errors;
    var tmpErrors = [...errors];
    tmpErrors.splice(
      errors.findIndex((error) => error.path.indexOf(name) > -1),
      1
    );
  
    return tmpErrors;
  }
  