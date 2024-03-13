import { Button, ButtonProps } from "@nextui-org/react";
import { useTranslations } from 'next-intl';

export default function CancelButton({ children, ...props }: ButtonProps) {
  const t = useTranslations('global');
  return <Button {...props}>{t('cancel')}</Button>
}