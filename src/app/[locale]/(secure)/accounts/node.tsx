
"use client";
import { Button } from "@/components/atom";
import withSensitivity from "@/components/atom/with-sensitivity";
import { Account } from "@/lib/data/types";

import ActionDropDown from "./action-dropdown";

export default function AccountNode({ account }: { account: Account }) {
  
  const Span = withSensitivity((props: any) => <span {...props} />);
  return (
    <li key={account.account_no} className="flex flex-row items-center bg-pink-300">
        <div className="flex-1 flex-col bg-green-300">
          <span className="text-xs">{account.account_name}</span> 
          <span className="text-lg">{account.account_no}</span>
        </div>
        <div className="flex-col basis-1/4 bg-red-200">
          <Span>{account.avail_balance}</Span> 
          <Span>{account.balance}</Span>
        </div>
        <ActionDropDown />
    </li>
  );
};
