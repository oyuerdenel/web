"use client";

import { fetchStatements } from "@/actions/statement";
import { StatementRequestBody, StatementResponse } from "@/lib/data/types";
import { AuthError, isCustomNumber } from "@/lib/utils";
import { processResponse } from "@/lib/utils/client";
import { Pagination } from "@nextui-org/react";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { toast } from "sonner";

const initialValues: StatementRequestBody = {
  account_no: "",
  start_date: new Date(Date.now()).toISOString(),
  end_date: new Date(Date.now()).toISOString(),
  page: 1,
  page_size: 25,
  total_page: 1,
};

type ModifiedStatementResponse = StatementResponse & { groupedData: [] };
export default function StatementPagination({
  searchParams,
  children,
}: {
  searchParams: StatementRequestBody;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const { replace, push } = useRouter();
  const [params, setParams] = useState(searchParams);

  useEffect(() => {
    if (!searchParams.total_page) {
      var statement_list: ModifiedStatementResponse;

      fetchStatements(searchParams)
        .then((ret) => {
          return processResponse(ret);
        })
        .then((resp: ModifiedStatementResponse) => {
          statement_list = resp;

          if (isCustomNumber(statement_list?.total_pages)) {
            searchParams.total_page = Number(
              statement_list.total_pages
            ).valueOf();
            setParams({ ...searchParams } as StatementRequestBody);
          }
        })
        .catch((e) => {
          if (e instanceof AuthError) {
            push("/?callbackUrl=/accounts");
          } else if (e instanceof Error) {
            toast.error(e.message);
          } else if (!!e) {
            toast.error(e as string);
          }
        });
    }
  }, [searchParams.total_page]);

  const handlePaginationChange = (page: number) => {
    searchParams.page = page;
    const queryParams = new URLSearchParams(searchParams);

    replace(`${pathname}?${queryParams.toString()}`);
    // onChange(params)
    return false;
  };

  var pagination: ReactNode;
  if (!params.total_page) {
    pagination = null;
  } else {
    pagination = (
      <Pagination
        total={params?.total_page ?? 1}
        page={params.page}
        onChange={handlePaginationChange}
        className="self-center"
      />
    );
  }

  return (
    <div className="mt-5 flex-col flex items-start gap-sm">
      {pagination}
      {children}
      {pagination}
    </div>
  );
}
