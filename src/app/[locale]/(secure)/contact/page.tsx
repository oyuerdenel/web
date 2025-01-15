import PageTitle from "@/components/atom/page-title";
import { Link } from "@nextui-org/react";
import { useTranslations } from "next-intl";
import { ReactNode } from "react";
import {
  LiaPhoneSolid,
  LiaFaxSolid,
  LiaEnvelope,
  LiaExternalLinkAltSolid,
} from "react-icons/lia";

export default function Page() {
  const t = useTranslations("global");
  return (
    <>
      <PageTitle>{t("contact")}</PageTitle>
      <h2>
        Манай хаяг Бодь цамхаг, Жигжиджавын гудамж 3 /Сүхбаатарын талбай/,
        Улаанбаатар 15160, Монгол улс
      </h2>
      <Row>
        <Label icon={<LiaPhoneSolid size={20} />}>Утас:</Label>
        <Link href={`tel:${"+976 75771199"}`}>(976) 7577-1199</Link>
      </Row>
      <Row>
        <Label icon={<LiaFaxSolid size={20} />}>Факс:</Label>(976) 7577-0055
      </Row>
      <Row>
        <Label icon={<LiaEnvelope size={20} />}>И-мэйл:</Label>{" "}
        <Link href="mailto:info@bogdbank.com">info@bogdbank.com</Link>
      </Row>
      <Row>
        <Label icon={<LiaExternalLinkAltSolid size={20} />}>Вэб сайт:</Label>{" "}
        <Link href="https://www.bogdbank.com">www.bogdbank.com</Link>
      </Row>
    </>
  );
}

const Row = ({ children }: { children: ReactNode }) => {
  return <div className="flex flex-row gap-sm">{children}</div>;
};

const Label = ({
  children,
  icon,
}: {
  children: ReactNode;
  icon?: ReactNode;
}) => {
  return (
    <span className="flex flex-row items-center gap-xs">
      {icon ?? null}
      {children}
    </span>
  );
};
