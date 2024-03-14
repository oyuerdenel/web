import { getServerSession } from "next-auth/next"
import { authOptions } from "@/app/auth.config"
import { getTranslations } from 'next-intl/server';

/**
 * is import api.server correct here? hybrid import?
 */

export default async function Page() {
  const session = await getServerSession(authOptions);
  const t = await getTranslations('accounts');


  if (session) {
    return (
      <>
        <h1>{t('accounts')}</h1>
      </>
    )
  }
  return <p>Access Denied</p>
}