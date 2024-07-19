"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { ButtonProps, Switch } from "@nextui-org/react";
import { CiLight, CiDark, CiTimer } from "react-icons/ci";
import HeaderButton from "./molecules/header-button";

const themes = ["citizen-light", "citizen-dark", "corp-light", "corp-dark"];

export default function ThemeSwitcher(props: ButtonProps) {
  const [mounted, setMounted] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const [themeType, setThemeType] = useState(undefined as string | undefined);

  // console.log("localStorage.getItem('theme')", localStorage.getItem('theme'));
  // console.log("useTheme: ", resolvedTheme);

  const handleValueChange = () => {
    if (!themeType && resolvedTheme?.includes("light")) {
      setTheme("dark");
      return;
    } else if (!themeType && !resolvedTheme?.includes("light")) {
      setTheme("light");
    }

    if (resolvedTheme?.includes("light")) setTheme(themeType + "-dark");
    else setTheme(themeType + "-light");
  };

  useEffect(() => {
    if (resolvedTheme) {
      if (themes.indexOf(resolvedTheme) > -1)
        setThemeType(resolvedTheme.split("-")[0]);
      else {
        setThemeType(undefined);
      }
    }
    setMounted(true);
  }, [resolvedTheme]);

  if (!mounted)
    return (
      <Switch
        isSelected={false}
        size="lg"
        color="primary"
        thumbIcon={<CiTimer />}
      />
    );

  // return <ThemeSwitch/> // Ганц товчлуураар theme солих

  return (
    <HeaderButton
      color={resolvedTheme?.includes("light") ? "default" : "primary"}
      onPress={handleValueChange}
      {...props}
    >
      {!resolvedTheme?.includes("light") ? (
        <CiLight className="text-base" />
      ) : (
        <CiDark className="text-base" />
      )}
    </HeaderButton>
  );
}
