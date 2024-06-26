"use client";

import AddBillGroupButton from "@/components/page/bpay/add-bill-group-button";
import GroupList from "@/components/page/bpay/list";
import { Suspense, useRef } from "react";

export default function Page({ searchParams }: { searchParams: any }) {
  const key = useRef(0);
  const handleAddSuccess = () => {
    key.current += 1;
  };
  return (
    <div>
      <h1>B-Pay</h1>
      <div>
        <AddBillGroupButton onAddSuccess={handleAddSuccess} />
      </div>
      <Suspense fallback={<span>ачааллаж байна</span>}>
        <GroupList searchParams={searchParams} hook={key.current} />
      </Suspense>
    </div>
  );
}
