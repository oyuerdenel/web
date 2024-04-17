"use client";
import { useSearchParams, usePathname, useRouter } from "next/navigation";
import { Input, SubmitButton } from "@/components/atom";
import { StatementRequestBody } from "@/lib/data/types";
export default function StatementFilter({
  searchParams,
}: {
  searchParams?: StatementRequestBody;
}) {
  const pathname = usePathname();
  const { replace } = useRouter();

  console.log("Filter.searchParams", searchParams);
  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const params = new URLSearchParams(searchParams);

    if (
      formData.get("account_no") != params.get("account_no") ||
      formData.get("start_date") != params.get("start_date") ||
      formData.get("end_date") != params.get("end_date") ||
      formData.get("page_size") != params.get("page_size")
    ) {
      params.set("account_no", formData.get("account_no")?.toString() || "");
      params.set("start_date", formData.get("start_date")?.toString() || "");
      params.set("end_date", formData.get("end_date")?.toString() || "");
      params.set("page_size", formData.get("page_size")?.toString() || "");
      params.delete("total_page");
      params.delete("page");
    } else {
      params.delete("account_no");
    }
    replace(`${pathname}?${params.toString()}`);
    // onChange(params)
    return false;
  }

  return (
    <div className="relative flex flex-1 flex-shrink-0">
      <form onSubmit={handleSearch}>
        <input hidden defaultValue={searchParams?.page_size} name="page_size" />
        <Input
          placeholder="дансны дугаар"
          defaultValue={searchParams?.account_no ?? ""}
          name="account_no"
        />
        <Input
          defaultValue={searchParams?.start_date ?? ""}
          name="start_date"
        />
        <Input defaultValue={searchParams?.end_date ?? ""} name="end_date" />
        <SubmitButton type="submit" color="primary">
          хайх
        </SubmitButton>
      </form>
    </div>
  );
}
