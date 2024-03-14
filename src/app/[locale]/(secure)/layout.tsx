import { ThemeSwitcher, TokenTimer } from "@/components";
import LocaleSwitcher from "@/components/locale-switcher";
import { Navbar, NavbarContent, NavbarItem } from "@nextui-org/react";
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

export default async function Layout({ children }: { children: React.ReactNode }) {
  const t = await getTranslations('global');

  const links = [
    {
      name: t('accounts'),
      href: 'accounts'
    },
    {
      name: t('statement'),
      href: 'statement'
    },
    {
      name: t('my-devices'),
      href: 'devices'
    },
    {
      name: 'Test',
      href: 'test'
    },
  ]

  return (
    <div className="h-full">
      <Navbar>
        <NavbarContent justify="start">
          {links.map(link =>
            <NavbarItem key={link.href}>
              <Link
                key={link.name}
                href={link.href} >{link.name}</Link>
            </NavbarItem>)}
        </NavbarContent>
        <NavbarContent justify="end">
          <NavbarItem>
            <ThemeSwitcher />
          </NavbarItem>
          <NavbarItem>
            <TokenTimer />
          </NavbarItem>
          <NavbarItem>
            <LocaleSwitcher />
          </NavbarItem>
        </NavbarContent>
      </Navbar>
      <div className="min-h-full container mx-auto bg-default-100">
        {children}
      </div>
    </div>
  );
}