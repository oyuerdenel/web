import BackLink from "@/components/atom/back-link";
import { Button, Link } from "@heroui/react";
import { SubmitButton } from "../atom";
import { useTranslations } from "next-intl";
import BackButton from "../atom/back-button";



export default function NotFoundPage() {
  const t_global = useTranslations("global");
  return (
    <main className="flex flex-col w-16 sm:w-32 md:w-48 lg:w-64 xl:w-80 2xl:w-96  place-items-center gap-2 mx-auto">
      <p className="text-6xl xl:text-8xl 2xl:text-9xl font-semibold text-primary-500">404</p>
      <p className="text-3xl text-neutral-500">Хуудас олдсонгүй</p>
      <p className="text-center text-neutral-500">Таны хайж буй хуудасны нэр солигдох эсвэл устгагдсан байж магадгүй байна.</p>

      <div className="flex flex-row gap-4 mt-4">
        <BackButton >
          {t_global("back")}
        </BackButton>
        <Button as={Link} isBlock href="/accounts" className="bg-primary-500 text-white">
          {t_global("home")}
        </Button>
      </div>
    </main>

  );
}
