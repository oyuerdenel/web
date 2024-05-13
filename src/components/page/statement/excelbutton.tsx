"use client";
import { onGetExporProduct } from "./excel";
import { StatementRequestBody } from "@/lib/data/types";
export default function ExcelButton({
  products,
  productExports,
  searchParams,
}: {
  products: String;
  productExports: String;
  searchParams: StatementRequestBody;
}) {
  console.log("searchparams", searchParams);
  return (
    <div>
      <button
        onClick={() =>
          onGetExporProduct(
            products.toString(),
            productExports.toString(),
            searchParams
          )
        }
        className="group relative h-12 overflow-hidden rounded-md bg-blue-500 px-6 text-neutral-50 transition hover:bg-blue-600"
      />
    </div>
  );
}
