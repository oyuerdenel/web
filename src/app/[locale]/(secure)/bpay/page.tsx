"use client";

import { login } from "@/actions/bpay";
import Search from "@/components/page/bpay/search-button";
import { Button } from "@nextui-org/react";
import { useEffect } from "react";

export default function Page() {
  useEffect(() => {
    login().then((ret) => {
      console.log("ret", ret);
    });
  }, []);
  return (
    <div>
      <h1>B-Pay</h1>
      <div>
        <Search />
      </div>
    </div>
  );
}
