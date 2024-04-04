"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Switch } from "@nextui-org/react";
import { CiLight, CiDark, CiTimer } from "react-icons/ci";

const themes = ["citizen-light", "citizen-dark", "corp-light", "corp-dark"];

export default function ThemeSwitcher() {
  const [mounted, setMounted] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const [themeType, setThemeType] = useState(undefined as string | undefined);

  // console.log("localStorage.getItem('theme')", localStorage.getItem('theme'));
  console.log("useTheme: ", resolvedTheme);

  const handleValueChange = (isSelected: boolean) => {
    if (isSelected) setTheme(themeType + "-light");
    else setTheme(themeType + "-dark");
  };

  useEffect(() => {
    if (resolvedTheme) {
      if (themes.indexOf(resolvedTheme) > -1)
        setThemeType(resolvedTheme.split("-")[0]);
      else {
        setThemeType("corp");
      }
    }
    setMounted(true);
  }, [resolvedTheme]);

  if (!mounted)
    return (
      <Switch
        isSelected={false}
        size="lg"
        color="secondary"
        thumbIcon={<CiTimer />}
      />
    );

  return (
    <Switch
      isSelected={resolvedTheme === themeType + "-light"}
      size="lg"
      color="secondary"
      onValueChange={handleValueChange}
      thumbIcon={({ isSelected, className }) => {
        return !!isSelected ? (
          <CiLight className={className} />
        ) : (
          <CiDark className={className} />
        );
      }}
    />
  );
}
