'use server'

import { requestConfirmationCode } from "@/data/api";

export async function sendConfirmation(formData: FormData) {
  const data = {
    type: formData.get('customerId'),
    method: formData.get('amount'),
    value: formData.get('status'),
  }


  const resp = await requestConfirmationCode(data);

  console.debug('resp', resp);
  // mutate data
  // revalidate cache
}
