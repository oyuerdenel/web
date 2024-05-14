"use client";
import { getExcelStatement } from "@/actions/statement/excel";
import { StatementRequestBody } from "@/lib/data/types";
import { Button } from "@/components/atom";
import { FaFilePdf } from "react-icons/fa6";
export default function PdfButton({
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
      <FaFilePdf size={20} color="#f40f02" />
      Pdf
    </Button>
  );
}
