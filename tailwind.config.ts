import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";
const { heroui } = require("@heroui/react");
import { BRAND_COLOR } from "./src/global";

// HTML дээрх хэлбэржүүлэлт хийх - https://tailwindcomponents.com/cheatsheet/

const lightBase = {
  colors: {
    background: "#fff", // Ерөнхий light theme өнгө
    foreground: "#09090b",
    content1: "#fafafa",
    content2: "#f5f5f5",
    content3: "#e5e5e5",
    content4: "#D4D4D4",
    content5: "#A3A3A3",
    content6: "#737373",
    // Primary буюу үндсэн өнгө өөрчлөх бол https://smart-swatch.netlify.app/#248b45 энэ сайтыг ашиглаж өөрчилнө (Get JS Object copy & paste)
    primary: {
      600:"#004d3b",
      500: "#00674f",
      400: "#008060",
      300: "#00A075",
      200: "#05C48E",
      100: "#29DEA5",
      foreground: "#ffffff",
      DEFAULT: "#008060", /// Үндсэн өнгө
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
      DEFAULT: "#f79855",
      foreground: "#ffffff",
    },
    tertiary: {
      400: "#58759D",
      500: "#3C5475",
      DEFAULT: "#58759D",
      foreground: "#ffffff",
    },
    warning: {
      500: "#BD8235",
      400: "#CD9742",
      300: "#D6AD60",
      200: "#E7D2A1",
      100: "#F2E8CF",
      foreground: "#ffffff",
      DEFAULT: "#CD9742",
    },
    success: {
      DEFAULT: "#008060",
      900: "#1a8d70",
      800: "#339980",
      700: "#4da690",
      600: "#66b3a0",
      500: "#80c0b0",
      400: "#99ccbf",
      300: "#b3d9cf",
      200: "#cce6df",
      100: "#e6f2ef",
      50: "#f2f9f7",
      foreground: "#ffffff",
    },
    neutral:{
      500:"#0A0A0A",
      400:"#171717",
      300:"#333333",
      200:"#34363B",
      100:"#BDB8C1",
    },
    rejected:{
      DEFAULT: "#EF4444",
      500:"#EF4444",
      400:"#F87171",
      300:"#FCA5A5",
      200:"#FECACA",
      100:"#FEF2F2",
    },
  },
};

const darkBase = {
  colors: {
    background: "#000", // Ерөнхий dark theme өнгө
    foreground: "#fafafa",
    content1: "#090B09",
    content2: "#232422",
    content3: "#3c3b3a",
    content4: "#555554",
    content5: "#707070",
    content6: "#8c8c8c",
    white50: "#090B09",
    white100: "#232422",
    white200: "#3c3b3a",
    white300: "#555554",
    white400: "#707070",
    white500: "#8c8c8c",
    neutral:{
      500:"#BDB8C1",
      400:"#34363B",
      300:"#333333",
      200:"#171717",
      100:"#0A0A0A",
    },
    primary: {
      500: "#05C48E",
      400: "#00A075",
      300: "#008060",
      200: "#00674f",
      100: "#054234",
      foreground: "#ffffff",
      DEFAULT: "#00A075", /// Үндсэн өнгө
    },
    tertiary: {
      50: "#3C5475",
      100: "#58759D",
      200: "#71839d",
      300: "#8c9bb0",
      400: "#a8b4c4",
      500: "#e3e7ed",
      DEFAULT: "#a8b4c4",
      foreground: "#ffffff",
    },
  },
};

const config: Config = {
  content: [
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      // Богд үндсэн өнгө, ямар theme ашиглагдахаас үл хамаарч ашиглаж болно
      fontSize: {
        xs: ["0.625rem", "0.75rem"],
        tiny: ["0.625rem", "0.75rem"],
        sm: ["0.75rem", "1rem"],
        small: ["0.75rem", "1rem"],
        base: ["0.875rem", "1.25rem"],
        medium: ["0.875rem", "1.25rem"],
        lg: ["1rem", "1.5rem"],
        large: ["1rem", "1.5rem"],
        xl: ["1.125rem", "1.625rem"],
        "2xl": ["1.25rem", "1.75rem"],
        "3xl": ["1.5rem", "2rem"],
        "4xl": ["2rem", "2.5rem"],
        "5xl": ["3rem", "3.5rem"],
      },
      spacing: {
        xxs: "0.125rem", // -0.5
        xs: "0.25rem", // -1, 4px
        sm: "0.5rem", // -2
        ssm: "0.75rem", // -3
        md: "1rem", // -4, 16px
        mmd: "1.25rem", // -5
        lg: "1.5rem", // -6, 24
        xl: "2rem", // -8
        xlm: "2.5rem", // -10
        xxl: "3rem", // -12
        xxxl: "4rem", // -16
      },
      colors: {
        bogdPrimary: BRAND_COLOR, // <Button className='bg-bogdPrimary text-white' radius='md'>Bogd Primary Button</Button>
        bogdSecondary: "#f4883b", // <Button className='bg-bogdSecondary text-white' radius='md'>Bogd Secondary Button</Button>
        transparent: "transparent",
      },
      borderRadius: {
        sm: "0.125rem", // rounded-small
        small: "0.125rem", // rounded-small
        medium: "0.25rem", // rounded-medium
        md: "0.25rem", // rounded-medium
        large: "0.375rem", // rounded-large
        lg: "0.375rem", // rounded-large
      },
      fontFamily: {
        sans: ["var(--font-nunito)"],
        bogdIcon: ["bogd", "sans-serif"],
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
    heroui({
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
        disabledOpacity: 0.5, // this value is applied as opacity-[value] when the component is disabled
        dividerWeight: "1px", // h-divider the default height applied to the divider component
        lineHeight: {
          tiny: "1rem", // text-tiny
          small: "1.25rem", // text-small
          medium: "1.5rem", // text-medium
          large: "1.75rem", // text-large
        },
        radius: {
          sm: "0.125rem", // rounded-small
          small: "0.125rem", // rounded-small
          medium: "0.25rem", // rounded-medium
          md: "0.25rem", // rounded-medium
          large: "0.375rem", // rounded-large
          lg: "0.375rem", // rounded-large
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
          layout: {},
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
          layout: {},
          colors: {
            ...lightBase.colors,
            // Primary буюу үндсэн өнгө өөрчлөх бол https://smart-swatch.netlify.app/#248b45 энэ сайтыг ашиглаж өөрчилнө (Get JS Object copy & paste)
            // UPDATE: https://colordesigner.io/gradient-generator
            // Secondary буюу туслах өнгө өөрчлөх бол https://smart-swatch.netlify.app/#248b45 энэ сайтыг ашиглаж өөрчилнө (Get JS Object copy & paste)
            background: "#fff", // corp-light дээр тусгайлан өнгө ашиглах бол
            foreground: "#000",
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
          },
        },
        "corp-dark": {
          extend: "dark",
          layout: {},
          colors: {
            ...darkBase.colors,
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
            // Primary буюу үндсэн өнгө өөрчлөх бол https://smart-swatch.netlify.app/#248b45 энэ сайтыг ашиглаж өөрчилнө (Get JS Object copy & paste)
            // Secondary буюу туслах өнгө өөрчлөх бол https://smart-swatch.netlify.app/#248b45 энэ сайтыг ашиглаж өөрчилнө (Get JS Object copy & paste)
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
