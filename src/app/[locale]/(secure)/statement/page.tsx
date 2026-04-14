import { StatementRequestBody } from "@/lib/data/types";
import { Statement } from "@/components/page/statement/statement";



export default function Page({
  searchParams,
}: {
  searchParams?: StatementRequestBody;
}) {
  return (
    <div className="w-full">
      <Statement searchParams={searchParams} />
    </div>
  );
}
