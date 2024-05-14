"use client";
import { getExcelStatement } from "@/actions/statement/excel";
import { StatementRequestBody } from "@/lib/data/types";
import { Button } from "@/components/atom";
import { FaFileExcel } from "react-icons/fa6";
export default function ExcelButton({
  products,
  productExports,
  searchParams,
}: {
  products: String;
  productExports: String;
  searchParams: StatementRequestBody;
}) {
  return (
    <Button
      onClick={() =>
        getExcelStatement(
          products.toString(),
          productExports.toString(),
          searchParams
        )
      }
    >
      <FaFileExcel size={20} color="#1d6f42" />
      Excel
    </Button>
  );
}
