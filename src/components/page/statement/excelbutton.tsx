"use client";
import { onGetExporProduct } from "./excel";
import { StatementRequestBody } from "@/lib/data/types";
import { Button } from "@/components/atom";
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
    <div>
      <Button
        onClick={() =>
          onGetExporProduct(
            products.toString(),
            productExports.toString(),
            searchParams
          )
        }
      >
        Excel
      </Button>
    </div>
  );
}
