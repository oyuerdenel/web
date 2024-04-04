import Link from 'next/link';
import { useTranslations } from 'next-intl';

export default function Logo() {
  const t = useTranslations('global');
  return <Link href="/" className="inline-block relative">
            <div className="font-iconBogdbank text-[55px] font-normal before:content-['\e90e'] hover:rotate-[120deg] ease-in-out duration-300 float-left text-foreground-800"></div>
            <span className="ml-2.5 color-white box-border">
                <span className="text-[26px] uppercase font-bold leading-[70px]">{t('logo-name')}</span>
                <span className="text-[10px] uppercase font-normal leading-[10px] absolute bottom-[20px] right-0">{t('logo-slogan')}</span>
            </span>
        </Link>
}
