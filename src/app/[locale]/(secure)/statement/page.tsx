import { StatementRequestBody } from "@/lib/data/types";
import { Statement } from "@/components/page/statement/statement";

const initialValues: StatementRequestBody = {
  account_no: "",
  start_date: new Date(Date.now()).toISOString().substring(0, 10),
  end_date: new Date(Date.now()).toISOString().substring(0, 10),
  type: "all",
};

export default function Page({
  searchParams,
}: {
  searchParams?: StatementRequestBody;
}) {
  searchParams = { ...initialValues, ...searchParams };

  return (
    <div className="w-full">
      <Statement searchParams={searchParams} />
    </div>
  );
}
