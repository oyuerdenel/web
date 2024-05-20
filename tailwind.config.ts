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
      50: "#e3fcec",
      100: "#bef0cf", /// Ашиглах заавар: <Button className='bg-primary-100' radius='sm'>Primary</Button>
      200: "#99e5b1",
      300: "#71da93",
      400: "#4bd075",
      500: "#32b65b",
      600: "#258e46",
      700: "#186531",
      800: "#0a3d1c",
      900: "#001604",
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
    background: "#09090b", // Ерөнхий dark theme өнгө
    foreground: "#fafafa",
  },
};

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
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
            primary: {
              50: "#e3fcec",
              100: "#bef0cf", /// Ашиглах заавар: <Button className='bg-primary-100' radius='sm'>Primary</Button>
              200: "#99e5b1",
              300: "#71da93",
              400: "#4bd075",
              500: "#32b65b",
              600: "#258e46",
              700: "#186531",
              800: "#0a3d1c",
              900: "#001604",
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
            primary: {
              50: "#f2f2f8",
              100: "#d7d7db", /// Ашиглах заавар: <Button className='bg-primary-100' radius='sm'>Primary</Button>
              200: "#bbbbc1",
              300: "#a1a1a7",
              400: "#86868e",
              500: "#6c6c76",
              600: "#54545b",
              700: "#3c3c42",
              800: "#242429",
              900: "#0c0c13",
              foreground: "#ffffff",
              DEFAULT: "#18181b", /// Үндсэн өнгө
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
              50: "#f2f2f2",
              100: "#d9d9d9", /// Ашиглах заавар: <Button className='bg-primary-100' radius='sm'>Primary</Button>
              200: "#bfbfbf",
              300: "#a6a6a6",
              400: "#8c8c8c",
              500: "#595959",
              600: "#54545b",
              700: "#404040",
              800: "#262626",
              900: "#0d0d0d",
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
