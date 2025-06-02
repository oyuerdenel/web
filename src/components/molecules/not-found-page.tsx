import BackLink from "@/components/atom/back-link";
import { Button, Link } from "@heroui/react";
import { SubmitButton } from "../atom";
import { useTranslations } from "next-intl";

export default function NotFoundPage() {
  const t_global = useTranslations("global");
  return (
    <main className="flex h-full flex-col items-center justify-center gap-2">
      <div className="w-[272px] h-[174px]">
        <p className="flex text-9xl justify-center items-center font-semibold text-primary-500 w-full h-full">404</p>
      </div>
      <div className="w-[272px] h-[33px]">
        <p className="flex text-[24px] justify-center items-center font-nunito text-darkBase-content2 w-full h-full">{t_global("not-found")}</p>
      </div>
      <div className="w-[272px] h-[32px] mt-2">
        <p className="flex text-base font-medium text-center justify-center items-center text-darkBase-content2 w-full h-full">Таны хайж буй хуудасны нэр солигдох эсвэл устгагдсан байж магадгүй байна.</p>
      </div>
      <div className="flex flex-row gap-4 w-[272px] h-[44px] mt-4">
        <BackLink isBlock className="w-[120px] h-[44px] inline-block bg-lightBase-content1 border border-lightBase-content6 text-darkBase-content2 text-center py-3 text-base rounded hover:bg-content3 transition hover:no-underline ml-2">
          {t_global("back")}
        </BackLink>
        <Link isBlock href="/" className=" w-[120px] h-[44px] inline-block bg-primary-500 text-white text-center text-sm text-base py-3 rounded hover:bg-primary-400 transition hover:no-underline">
          {t_global("home")}
        </Link>
      </div>
    </main>
  );
}
