import BackLink from "@/components/atom/back-link";
import { Link } from "@nextui-org/react";

export default function NotFoundPage() {
  return (
    <main className="flex h-full flex-col items-center justify-center gap-2">
      <h2 className="text-xl font-semibold">404 Not Found</h2>
      <p>Хуудас олдсонгүй</p>
      <div className="flex flex-row">
        <Link isBlock href="/" underline="hover">
          Нүүр
        </Link>
        <BackLink isBlock underline="hover">
          Буцах
        </BackLink>
      </div>
    </main>
  );
}
