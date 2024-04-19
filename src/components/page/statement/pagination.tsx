"use client";

import { StatementRequestBody } from "@/lib/data/types";
import { Pagination } from "@nextui-org/react";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode } from "react";

const initialValues: StatementRequestBody = {
  account_no: "",
  start_date: new Date(Date.now()).toISOString(),
  end_date: new Date(Date.now()).toISOString(),
  page: 1,
  page_size: 25,
  total_page: 1,
};

export default function StatementPagination({
  searchParams,
  children,
}: {
  searchParams: StatementRequestBody;
  children: ReactNode
}) {
  const pathname = usePathname();
  const { replace } = useRouter();

  const handlePaginationChange = (page: number) => {
    searchParams = {
      ...searchParams,
      page,
    };

    const params = new URLSearchParams(searchParams);

    replace(`${pathname}?${params.toString()}`);
    // onChange(params)
    return false;
  };

  return (
    <div className="mt-5 flex-col flex items-center">
      <Pagination
        total={searchParams?.total_page ?? 1}
        page={searchParams.page}
        onChange={handlePaginationChange}
      />
      {children}
      <Pagination
        total={searchParams?.total_page ?? 1}
        page={searchParams.page}
        onChange={handlePaginationChange}
      />
    </div>
  );
}
