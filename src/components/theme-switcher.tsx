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
        color="primary"
        thumbIcon={<CiTimer />}
      />
    );

  // return <ThemeSwitch/> // Ганц товчлуураар theme солих

  return (
    <Switch
      isSelected={resolvedTheme === themeType + "-light"}
      size="lg"
      color="primary"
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

import {VisuallyHidden, useSwitch} from "@nextui-org/react";

const ThemeSwitch = (props) => {
  const {
    Component, 
    slots, 
    isSelected, 
    getBaseProps, 
    getInputProps, 
    getWrapperProps
  } = useSwitch(props);

  return (
    <div className="flex flex-col gap-2">
      <Component {...getBaseProps()}>
          <VisuallyHidden>
            <input {...getInputProps()} />
          </VisuallyHidden>
          <div
            {...getWrapperProps()}
            className={slots.wrapper({
              class: [
                "w-9 h-9",
                "flex items-center justify-center",
                "rounded-lg bg-default hover:bg-primary-100",
              ],
            })}
          >
            {isSelected ? <CiLight/> : <CiDark/>}
          </div>
      </Component>
    </div>
  )
}