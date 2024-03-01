This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:
файл:
`.env.example` -> `.env.local`
доторх `NEXTAUTH_SECRET` утгыг дараах command-аар үүсгэнэ. `NEXT_WEBPACK_USEPOLLING=1` Хэрэв windows ашиглаж байгаа бол үүнийг оруулах.
```bash
openssl rand -base64 32
```

`ENC_SECRET`-ыг харин асууж авна, тус утга нь нууц бөгөөд external-server дээр ашигладаг encryption key



Хэрвээ Docker ашиглахгүй бол npm v20.10 суулгаж ажиллана
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Docker
unix/linux:
```bash
COMPOSE_DOCKER_CLI_BUILD=1 DOCKER_BUILDKIT=1 docker-compose build
docker-compose up
```

windows:
```bash
SET "COMPOSE_DOCKER_CLI_BUILD=1" & SET "DOCKER_BUILDKIT=1" & docker-compose build
docker-compose up
```

get docker container shell
```
docker exec -it bb-banking-web_app_1 /bin/sh
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

install following extensions for VSCode:
I18n-ally https://next-intl-docs.vercel.app/docs/workflows/vscode-integration#i18n-ally



I18n ашиглалт:

async components (server):
```tsx
import { getTranslations } from 'next-intl/server';
//...
const t = await getTranslations('global');
```

non-async components (server & client):
```tsx
import { useTranslations } from 'next-intl';
//...
const t = useTranslations('security');
```

Client components (`use client`) нууд дээр заавал гадуур нь Provider-аар wrapлах шаардлагатай. Default-оор бүх translation-уудыг client-руу явуулдаггүй (performance and server load), тиймээс тус бүрт нь wrap хийж явуулна. `login-form-client.tsx` болон `login-form.tsx`-ыг харна уу. Wrapлахдаа тухайн I18n-ын namespace-ээ `global`-ын хамт зааж өгнө:
```tsx
import pick from 'lodash/pick';
//...
<NextIntlClientProvider
  messages={
    // … and provide the relevant messages
    pick(messages, ['global', 'security'])
  }
>
  <LoginFormClient {...props} />
</NextIntlClientProvider>
```