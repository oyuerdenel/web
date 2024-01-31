'use server'

import { requestConfirmationCode } from "@/data/api";

export async function sendConfirmation(formData: FormData) {
  console.log('form data', formData);
  const data = {
    type: 'NEW_DEVICE',
    method: formData.get('method')
  }


  const resp = await requestConfirmationCode(data);

  console.debug('resp', resp);
  // mutate data
  // revalidate cache
}
