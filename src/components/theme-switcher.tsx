"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Switch } from "@nextui-org/react";
import { CiLight, CiDark, CiTimer } from "react-icons/ci";

export default function ThemeSwitcher({themeType}:{themeType: string}) {
  const [mounted, setMounted] = useState(false)
  const { resolvedTheme, setTheme } = useTheme();

  // console.log("localStorage.getItem('theme')", localStorage.getItem('theme'));
  console.log("useTheme: ", useTheme());
  const handleValueChange = (isSelected: boolean) => {
    if (isSelected) 
      setTheme(themeType + '-light');
    else
      setTheme(themeType + '-dark');
  }

  useEffect(() => {
    setMounted(true)
  }, [resolvedTheme])

  if (!mounted)
    return <Switch
      isSelected={false}
      size="lg"
      color="secondary" thumbIcon={<CiTimer />} />

  return (
    <Switch
      isSelected={resolvedTheme === themeType+'-light'}
      size="lg"
      color="secondary"
      onValueChange={handleValueChange}
      thumbIcon={({ isSelected, className }) =>{
        return (!!isSelected ? (
          <CiLight className={className} />
        ) : (
          <CiDark className={className} />
        ))}
      }
    />
  )

};

