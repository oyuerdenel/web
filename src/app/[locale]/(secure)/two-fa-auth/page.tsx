import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { redirect } from "next/navigation";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import AuthOff from "./disable-2fa";
import { AuthError, processResponse } from "@/lib/utils";
import { isEnabled } from "@/actions/two-fa-auth";
import { IsEnabled } from "@/lib/data/types";
import { ROLES, TwoFaVerificationType } from "@/global";
import AuthOn from "./enable-2fa";

export default async function Auth() {

  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");
  const TranslatedAuthOff = WithTranslationsProvider(AuthOff, [
    "settings", "global"
  ]);
  const TranslatedOnAuth = WithTranslationsProvider(AuthOn, [
    "settings", "accounts", "global"
  ]);
  if(!session.roles?.includes(ROLES.TRANSFER)){
    return null
  }
  try{
    let enable : IsEnabled;
    enable = processResponse(await isEnabled());
    return(
      enable === TwoFaVerificationType ? <TranslatedAuthOff /> : <TranslatedOnAuth />
    )
  } catch (e){
    if (e instanceof AuthError) {
        redirect("/login");
    } else {
        throw e;
    }
  }
}
