import { dataResponse } from "@/lib/utils";
import { BogdResponse } from "@/type";

export async function doTransaction(
  prevState: BogdResponse<any>,
  formData: FormData
) {
  console.log("transaction.formData: ", formData);

  return dataResponse(true);
}
