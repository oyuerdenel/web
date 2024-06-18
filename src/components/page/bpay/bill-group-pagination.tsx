"use client";

import { GroupBillPagination } from "@/lib/bpay/types";
import { Pagination } from "@nextui-org/react";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode } from "react";

export default function BillGroupPagination({
  searchParams,
}: {
  searchParams: GroupBillPagination;
}) {
  const pathname = usePathname();
  const { replace } = useRouter();

  const handlePaginationChange = (page: number) => {
    searchParams = {
      ...searchParams,
      current_page_no: page,
    };

    const params = new URLSearchParams(searchParams);

    replace(`${pathname}?${params.toString()}`);
    // onChange(params)
    return false;
  };

  if(searchParams?.total_pages <= 1) {
    return null;
  }

  return (
    <Pagination
      total={searchParams?.total_pages ?? 1}
      page={searchParams.current_page_no}
      onChange={handlePaginationChange}
    />
  );
}
