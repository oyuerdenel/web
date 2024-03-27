
"use client";
import { Button } from "@/components/atom";
import withSensitivity from "@/components/atom/with-sensitivity";
import { Account } from "@/lib/data/types";

import ActionDropDown from "./action-dropdown";
import { useFormatter } from "next-intl";

export default function AccountNode({ account }: { account: Account }) {
  

const format = useFormatter();
  const Span = withSensitivity((props: any) => <span {...props} />);
  return (
    <li key={account.account_no} className="flex flex-row items-center content-center px-5 py-3">
      <div className="flex-1 flex-col">
        <span className="text-xs">{account.account_name}</span> 
        <span className="text-s font-normal">{account.account_no}</span>
      </div>
      <div className="basis-1/3 flex-col pr-5">
        <p className="flex justify-between items-center">
          <span className="text-xs">Боломжит:</span>
          <Span  className="text-m text-inherit font-medium">{format.number(account.avail_balance)} {account.currency}</Span>
        </p> 
        <p className="flex justify-between items-center text-xs">
          <span className="">Үлдэгдэл:</span>
          <Span>{format.number(account.balance)} {account.currency}</Span>
        </p>
      </div>
      <ActionDropDown account={account} />
    </li>
  );
};
