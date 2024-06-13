"use client";

import { login } from "@/actions/bpay";
import AddBillGroupButton from "@/components/page/bpay/add-bill-group-button";
import Search from "@/components/page/bpay/search-button";
import { Button, ButtonGroup } from "@nextui-org/react";
import { useEffect, useState } from "react";
import { TbPlus } from "react-icons/tb";

export default function Page() {
  const [bills, setBills] = useState(undefined as any[] | undefined);

  useEffect(() => {
    login().then((ret) => {});
  }, []);
  return (
    <div>
      <h1>B-Pay</h1>
      <ButtonGroup>
        <AddBillGroupButton />
        <Search />
      </ButtonGroup>
      <div></div>
    </div>
  );
}
