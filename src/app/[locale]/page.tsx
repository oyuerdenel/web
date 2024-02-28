import ThemeSwitcher from "@/components/theme-switcher";
import LocaleSwitcher from "@/components/locale-switcher";

export default function Home({ params: { locale } }: { params: { locale: string } }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <ThemeSwitcher />
      <LocaleSwitcher />
      <span>locale: {locale}</span>
      <Box>
        <Link
          href="https://nextjs.org/docs?utm_source=create-next-app&utm_medium=appdir-template&utm_campaign=create-next-app">
          <Header>
            Docs{' '}
            <Span>
              -&gt;
            </Span>
          </Header>
          <Para>
            Find in-depth information about Next.js features and API.
          </Para>
        </Link>

        <Link
          href="https://nextjs.org/learn?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
        >
          <Header>
            Learn{' '}
            <Span>
              -&gt;
            </Span>
          </Header>
          <Para>
            Learn about Next.js in an interactive course with&nbsp;quizzes!
          </Para>
        </Link>

        <Link
          href="https://vercel.com/templates?framework=next.js&utm_source=create-next-app&utm_medium=appdir-template&utm_campaign=create-next-app"
        >
          <Header>
            Templates{' '}
            <Span>
              -&gt;
            </Span>
          </Header>
          <Para>
            Explore starter templates for Next.js.
          </Para>
        </Link>

        <Link
          href="https://vercel.com/new?utm_source=create-next-app&utm_medium=appdir-template&utm_campaign=create-next-app"
        >
          <Header>
            Deploy{' '}
            <Span>
              -&gt;
            </Span>
          </Header>
          <Para>
            Instantly deploy your Next.js site to a shareable URL with Vercel.
          </Para>
        </Link>
      </Box>
    </main>
  )
}


function Box({ children }: { children: React.ReactNode }) {
  return <div className="mb-32 grid text-center lg:max-w-5xl lg:w-full lg:mb-0 lg:grid-cols-4 lg:text-left">{children}</div>;
}

function Link({ children, href }: { children: React.ReactNode, href: string }) {
  return <a href={href}
    className="group rounded-lg border border-transparent px-5 py-4 transition-colors hover:border-gray-300 hover:bg-gray-100 hover:dark:border-neutral-700 hover:dark:bg-neutral-800/30"
    target="_blank"
    rel="noopener noreferrer"
  >{children}</a>
}


function Header({ children }: { children: React.ReactNode }) {
  return <h2 className={`mb-3 text-2xl font-semibold`}>{children}</h2>
}

function Span({ children }: { children: React.ReactNode }) {
  return <span className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transform-none">{children}</span>
}

function Para({ children }: { children: React.ReactNode }) {
  return <p className={`m-0 max-w-[30ch] text-sm opacity-50`}>
    {children}
  </p>
}