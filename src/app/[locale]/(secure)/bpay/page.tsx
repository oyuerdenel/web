"use client";

import { login } from "@/actions/bpay";
import AddBillGroupButton from "@/components/page/bpay/add-bill-group-button";
import Search from "@/components/page/bpay/search-button";
import { processResponse } from "@/lib/utils/client";
import { BogdResponse } from "@/types";
import { Button, ButtonGroup } from "@nextui-org/react";
import { useEffect, useState } from "react";
import { TbPlus } from "react-icons/tb";
import { toast } from "sonner";

export default function Page() {
  const [bills, setBills] = useState(undefined as any[] | undefined);

  useEffect(() => {
    login()
      .then((ret) => {
        const resp = processResponse(ret);
        if (resp?.code) {
          toast.info(resp?.message, { description: resp?.code });
        }
      })
      .catch((e) => {
        if (e instanceof Error) {
          toast.error(e.message);
        } else if(!!e) {
          toast.error(e as string);
        }
      });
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
