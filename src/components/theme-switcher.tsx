"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Switch } from "@nextui-org/react";
import { CiLight, CiDark } from "react-icons/ci";

export function ThemeSwitcher() {
  const [mounted, setMounted] = useState(false)
  const { theme, setTheme } = useTheme();

  const handleValueChange = (isSelected: boolean) => {
    if (isSelected)
      setTheme('light');
    else
      setTheme('dark');
  }

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <Switch
      defaultSelected
      isSelected={theme==='light'}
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
