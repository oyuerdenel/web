
import Link from 'next/link';
import { useTranslations } from 'next-intl';

export default function Logo() {
  const t = useTranslations('global');
  return <Link href="/" className="header-logo">
            <div className="font-iconBankBogd text-[55px] before:content-['\e90e'] hover:rotate-[120deg] ease-in-out duration-300 float-left text-foreground-800"></div>
            <span className="logo-name">
                <span id="bankName" className="name">{t('logo-name')}</span>
            <div className="slogan">{t('logo-slogan')}</div>
            </span>
        </Link>
}