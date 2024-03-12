
import Link from 'next/link';
import { useTranslations } from 'next-intl';

export default function Logo() {
  const t = useTranslations('global');
  return <Link href="/" className="header-logo">
            <div className="font-iconBankBogd text-5xl before:content-['\e90e'] transition ease-in-out delay-150 bg-blue-500 hover:-translate-y-1 hover:scale-110 hover:bg-indigo-500 duration-300 float-left text-black"></div>
            <span className="logo-name">
                <span id="bankName" className="name">{t('logo-name')}</span>
            <div className="slogan">{t('logo-slogan')}</div>
            </span>
        </Link>
}