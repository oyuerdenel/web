import type { Config } from 'tailwindcss'
const { nextui } = require("@nextui-org/react")

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    "./node_modules/@nextui-org/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    fontFamily: {
      iconBankBogd: ["bogd", 'sans-serif'],
    },
  },
  darkMode: "class",
  plugins: [nextui({
    themes: {
      irgen: {
        layout: {
        },
        colors: {
        }
      },
      dark: {
        layout: {
        },
        colors: {
        }
      }
    }
  })],
}
export default config
