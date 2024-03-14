"use client";
import { Button } from "@nextui-org/react";
import {
  getRatesCallApi,
  getRatesFetch,
  clearRatesCache,
} from "@/actions/test";
import { ExchangeRate } from "@/lib/data/types";
const RateUl = ({ rates }: { rates: ExchangeRate[] }) => {
  return (
    <ul>
      {rates.map((rate: ExchangeRate) => (
        <li key={rate.curr_code}>
          {rate.curr_code} - {rate.mongolbank}
        </li>
      ))}
    </ul>
  );
};
export default function Rates({ rates }: { rates: ExchangeRate[] }) {
  return (
    <>
      <Button
        onPress={async () => {
          await getRatesCallApi();
        }}
      >
        Rates callApi
      </Button>
      <Button
        onPress={async () => {
          await getRatesFetch();
        }}
      >
        Rates fetch
      </Button>
      <Button
        onPress={async () => {
          await clearRatesCache();
        }}
      >
        Rates cache clear
      </Button>
      <RateUl rates={rates} />
    </>
  );
}
