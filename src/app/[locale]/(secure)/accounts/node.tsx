"use client";
import { Button } from "@/components/atom";
import withSensitivity from "@/components/atom/with-sensitivity";
import { Account } from "@/lib/data/types";

export default function AccountNode({ account }: { account: Account }) {
  const Span = withSensitivity((props: any) => <span {...props} />);
  console.log("account.bogd_fees", account.bogd_fees);
  return (
    <li>
      {account.account_no} {account.account_name}
      <Button>Дансны нэр солих</Button>
      <Button>Хуулга</Button>
      <Span>{account.avail_balance}</Span>
    </li>
  );
}
