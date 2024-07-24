import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";
const { nextui } = require("@nextui-org/react");
import { BRAND_COLOR } from "./src/global";

// HTML дээрх хэлбэржүүлэлт хийх - https://tailwindcomponents.com/cheatsheet/

const lightBase = {
  colors: {
    background: "#fafafa", // Ерөнхий light theme өнгө
    foreground: "#09090b",
    // Primary буюу үндсэн өнгө өөрчлөх бол https://smart-swatch.netlify.app/#248b45 энэ сайтыг ашиглаж өөрчилнө (Get JS Object copy & paste)
    primary: {
      50: "#f5f9f5",
      100: "#eaf3eb", /// Ашиглах заавар: <Button className='bg-primary-100' radius='sm'>Primary</Button>
      200: "#d6e7d7",
      300: "#c1dcc4",
      400: "#acd0b1",
      500: "#98c49e",
      600: "#83b98b",
      700: "#6ead79",
      800: "#59a167",
      900: "#419656",
      foreground: "#ffffff",
      DEFAULT: "#248b45", /// Үндсэн өнгө
    },
    // Secondary буюу туслах өнгө өөрчлөх бол https://smart-swatch.netlify.app/#248b45 энэ сайтыг ашиглаж өөрчилнө (Get JS Object copy & paste)
    secondary: {
      50: "#ffeedd",
      100: "#ffd2b2", /// Ашиглах заавар: <Button className='bg-secondary-100' radius='sm'>Primary</Button>
      200: "#fab584",
      300: "#f79855",
      400: "#f37b26",
      500: "#d9620c",
      600: "#aa4c07",
      700: "#7a3504",
      800: "#4a2000",
      900: "#1e0800",
      foreground: "#ffffff",
      DEFAULT: "#f4883b", /// Туслах өнгө
    },
  },
};

const darkBase = {
  colors: {
    background: "#090B09", // Ерөнхий dark theme өнгө
    foreground: "#fafafa",
    primary: {
      50: "#0d130e",
      100: "#111912", /// Ашиглах заавар: <Button className='bg-primary-100' radius='sm'>Primary</Button>
      200: "#152417",
      300: "#192f1d",
      400: "#1c3b22",
      500: "#1e4828",
      600: "#20542d",
      700: "#226133",
      800: "#236f38",
      900: "#247c3e",
      foreground: "#ffffff",
      DEFAULT: "#248b45", /// Үндсэн өнгө
    },
  },
};

const config: Config = {
  content: [
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./node_modules/@nextui-org/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    fontFamily: {
      bogdIcon: ["bogd", "sans-serif"],
      //sans: ['Lato',]
    },
    opacity: {
      "0": "0",
      "20": "0.2",
      "40": "0.4",
      "60": "0.6",
      "80": "0.8",
      "100": "1",
    },
    extend: {
      // Богд үндсэн өнгө, ямар theme ашиглагдахаас үл хамаарч ашиглаж болно
      colors: {
        bogdPrimary: BRAND_COLOR, // <Button className='bg-bogdPrimary text-white' radius='md'>Bogd Primary Button</Button>
        bogdSecondary: "#f4883b", // <Button className='bg-bogdSecondary text-white' radius='md'>Bogd Secondary Button</Button>
        transparent: "transparent",
      },
    },
  },
  plugins: [
    plugin(function ({ addVariant, e }) {
      // addVariant("citizen-light", ":is(.citizen-light &)");
      // // addVariant("citizen-light", ({ modifySelectors, separator }) => {
      // //   modifySelectors(({ className }: { className: string }) => {
      // //     return `.${e(`citizen-light${separator}${className}`)}`;
      // //   });
      // // });
      // addVariant("citizen-dark", ":is(.citizen-dark &");
      // addVariant("corp-light", ":is(.corp-light &)");
      // addVariant("corp-dark", ":is(.corp-dark &)");
    }),
    nextui({
      prefix: "bogd",
      addCommonColors: true, // override common colors (e.g. "blue", "green", "pink").
      defaultTheme: "light", // default theme from the themes object
      defaultExtendTheme: "light", // default theme to extend on custom themes
      fonts: {
        roboto: "Comic Sans MS",
        manrope: "Andale Mono",
      },
      layout: {
        // Бүх theme дээрх ерөнхий default утгууд байршина
        spacingUnit: 4, // in px
        disabledOpacity: 0.5, // this value is applied as opacity-[value] when the component is disabled
        dividerWeight: "1px", // h-divider the default height applied to the divider component
        fontSize: {
          tiny: "10px", // text-tiny
          small: "12px", // text-small
          medium: "16px", // text-medium
          large: "18px", // text-large
        },
        lineHeight: {
          tiny: "1rem", // text-tiny
          small: "1.25rem", // text-small
          medium: "1.5rem", // text-medium
          large: "1.75rem", // text-large
        },
        radius: {
          small: "2px", // rounded-small
          medium: "4px", // rounded-medium
          large: "6px", // rounded-large
        },
        borderWidth: {
          small: "1px", // border-small
          medium: "2px", // border-medium
          large: "3px", // border-large
        },
      }, // common layout tokens (applied to all themes)
      themes: {
        "citizen-light": {
          // Зөвхөн сонгогдсон theme дээрх тохиргоонууд энд байршина, Ерөнхий theme-д тохируулсан утгыг өөрчлөх боломжтой
          extend: "light",
          layout: {
            radius: {
              small: "1px", // rounded-small
              medium: "2px", // rounded-medium
              large: "4px", // rounded-large
            },
          },
          colors: {
            ...lightBase.colors,
          },
        },
        "citizen-dark": {
          extend: "dark",
          layout: {},
          colors: {
            ...darkBase.colors,
            // Primary буюу үндсэн өнгө өөрчлөх бол https://smart-swatch.netlify.app/#248b45 энэ сайтыг ашиглаж өөрчилнө (Get JS Object copy & paste)
            // Secondary буюу туслах өнгө өөрчлөх бол https://smart-swatch.netlify.app/#248b45 энэ сайтыг ашиглаж өөрчилнө (Get JS Object copy & paste)
            secondary: {
              50: "#ffeedd",
              100: "#ffd2b2", /// Ашиглах заавар: <Button className='bg-secondary-100' radius='sm'>Primary</Button>
              200: "#fab584",
              300: "#f79855",
              400: "#f37b26",
              500: "#d9620c",
              600: "#aa4c07",
              700: "#7a3504",
              800: "#4a2000",
              900: "#1e0800",
              foreground: "#ffffff",
              DEFAULT: "#f4883b", /// Туслах өнгө
            },
          },
        },
        "corp-light": {
          extend: "light",
          layout: {
            radius: {
              small: "2px", // rounded-small
              medium: "4px", // rounded-medium
              large: "6px", // rounded-large
            },
          },
          colors: {
            ...lightBase.colors,
            // Primary буюу үндсэн өнгө өөрчлөх бол https://smart-swatch.netlify.app/#248b45 энэ сайтыг ашиглаж өөрчилнө (Get JS Object copy & paste)
            // UPDATE: https://colordesigner.io/gradient-generator
            primary: {
              50: "#f2f2f2",
              100: "#e5e5e5", /// Ашиглах заавар: <Button className='bg-primary-100' radius='sm'>Primary</Button>
              200: "#cbcccb",
              300: "#b2b3b2",
              400: "#999b99",
              500: "#818381",
              600: "#6a6d6a",
              700: "#545754",
              800: "#3f423f",
              900: "#2b2e2b",
              foreground: "#ffffff",
              DEFAULT: "#181b18", /// Үндсэн өнгө
            },
            // Secondary буюу туслах өнгө өөрчлөх бол https://smart-swatch.netlify.app/#248b45 энэ сайтыг ашиглаж өөрчилнө (Get JS Object copy & paste)
            secondary: {
              50: "#f2f2f3",
              100: "#d7d7d7", /// Ашиглах заавар: <Button className='bg-secondary-100' radius='sm'>Primary</Button>
              200: "#bcbcbc",
              300: "#a3a3a3",
              400: "#888889",
              500: "#6e6e6f",
              600: "#565656",
              700: "#3d3d3d",
              800: "#242424",
              900: "#0c0c0d",
              foreground: "#000000",
              DEFAULT: "#f4f4f5", /// Туслах өнгө
            },
            background: "#fafafa", // corp-light дээр тусгайлан өнгө ашиглах бол
            foreground: "#09090b",
          },
        },
        "corp-dark": {
          extend: "dark",
          layout: {},
          colors: {
            ...darkBase.colors,
            // Primary буюу үндсэн өнгө өөрчлөх бол https://smart-swatch.netlify.app/#248b45 энэ сайтыг ашиглаж өөрчилнө (Get JS Object copy & paste)
            primary: {
              50: "#0d0d0d",
              100: "#262626", /// Ашиглах заавар: <Button className='bg-primary-100' radius='sm'>Primary</Button>
              200: "#404040",
              300: "#54545b",
              400: "#595959",
              500: "#8c8c8c",
              600: "#a6a6a6",
              700: "#bfbfbf",
              800: "#d9d9d9",
              900: "#f2f2f2",
              foreground: "#27272a",
              DEFAULT: "#fafafa", /// Үндсэн өнгө
            },
            // Secondary буюу туслах өнгө өөрчлөх бол https://smart-swatch.netlify.app/#248b45 энэ сайтыг ашиглаж өөрчилнө (Get JS Object copy & paste)
            secondary: {
              50: "#f2f2f8",
              100: "#d7d7da",
              200: "#bdbdc0",
              300: "#a2a2a5",
              400: "#88888c",
              500: "#6f6f72",
              600: "#56565a",
              700: "#3d3d40",
              800: "#252528",
              900: "#0c0c12",
              foreground: "#fafafa",
              DEFAULT: "#27272a", /// Туслах өнгө
            },
            // background: "#09090b", // corp-dark дээр тусгайлан өнгө ашиглах бол
            // foreground: "#fafafa",
          },
        },
        light: lightBase,
        dark: darkBase,
      },
    }),
  ],
};
export default config;
