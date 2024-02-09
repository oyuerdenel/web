"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Switch } from "@nextui-org/react";
import { CiLight, CiDark, CiTimer } from "react-icons/ci";

export function ThemeSwitcher() {
  const [mounted, setMounted] = useState(false)
  const { resolvedTheme, setTheme } = useTheme();

  const handleValueChange = (isSelected: boolean) => {
    if (isSelected)
      setTheme('light');
    else
      setTheme('dark');
  }

  useEffect(() => {
    setMounted(true)
  }, [resolvedTheme])

  if (!mounted) return <Switch
    size="lg"
    color="secondary" thumbIcon={<CiTimer />} />

  return (
    <Switch
      defaultSelected
      isSelected={resolvedTheme === 'light'}
      size="lg"
      color="secondary"
      onValueChange={handleValueChange}
      thumbIcon={({ isSelected, className }) =>
        isSelected ? (
          <CiLight className={className} />
        ) : (
          <CiDark className={className} />
        )
      }
    />
  )
};
