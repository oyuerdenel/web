import { useRouter } from "@/i18n/routing";

export default function Page({ }) {
  const router = useRouter();
  router.replace("/accounts");
  return null;
}
