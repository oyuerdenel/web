import { ButtonProps } from "@nextui-org/react";
import { useTranslations } from 'next-intl';
import  Button  from "@/components/atom/button"

export default function CancelButton({ children, ...props }: ButtonProps) {
  const t = useTranslations('global');
  return <Button {...props}>{t('cancel')}</Button>
}