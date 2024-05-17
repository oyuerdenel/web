"use client";
import { getExcelStatement } from "@/actions/statement/excel";
import { StatementRequestBody } from "@/lib/data/types";
import { Button } from "@/components/atom";
import { FaFilePdf } from "react-icons/fa6";
import { Link } from "@nextui-org/react";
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
      as={Link}
      target="_blank"
      href={`/statement/pdf?start_date=${searchParams.start_date}&end_date=${searchParams.end_date}&account_no=${searchParams.account_no}`}
    >
      <FaFilePdf size={20} color="#f40f02" />
      Pdf
    </Button>
  );
}
