## Getting Started

First, run the development server:
файл:
`.env.example` -> `.env.local`
доторх `NEXTAUTH_SECRET` утгыг дараах command-аар үүсгэнэ. `NEXT_WEBPACK_USEPOLLING=1` Хэрэв windows ашиглаж байгаа бол үүнийг оруулах.

```bash
openssl rand -base64 32
```

`ENC_SECRET`-ыг харин асууж авна, тус утга нь нууц бөгөөд external-server дээр ашигладаг encryption key

npm v20.10 суулгаж ажиллана

```bash
npm run dev
```

### Docker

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

### Git

[commit convention](https://github.com/angular/angular/blob/22b96b9/CONTRIBUTING.md#-commit-message-guidelines)-г уншина уу

[Local Git](https://git.bogdbank.com) дээр merge үүсгэхгүй коммандын тайлбар болон дараалал

*Git дээрээс кодын өөрчлөлт татах буюу `pull` хийж авах коммандын дараалал:*

```
git pull origin master
```
```
git fetch --all
```
```
git rebase origin/master
```
```
git stash
```
```
git rebase origin/master
```
```
git stash pop
```


*Git рүү кодын өөрчлөлт илгээх буюу `push` хийх коммандын дараалал:*

```
git add .
```
```
git commit -m “Кодын өөрчлөлтийн тайлбар байршина“
```
```
git push origin master
```
```
git pull origin master
```

## Directory бүтэц

бүх file томровол folder болгож агуулгын задлана,
Уншиж танилцах шаардлагатай зүйлс:

- Atomic Design
- [nextjs App Router project structure](https://nextjs.org/docs/getting-started/project-structure)
- [nextjs App Router file-conventions](https://nextjs.org/docs/app/building-your-application/routing#file-conventions)
- [Project Organization and File Colocation](https://nextjs.org/docs/app/building-your-application/routing/colocation)

```
├── public - гаднаас шууд хандах бүхий л public file-ууд
├── src - nextjs үндсэн source code
│   ├── actions - сервер тал дээр ажиллах үндсэн action-ууд бичигдэнэ, хэрвээ томрох бол дотроо folder бүтцээр задрана
│   │   ├── devices.ts - devices-тэй хамаарлтай action-ууд
│   │   └── accounts - задарсан хэлбэрээр
│   │       ├── display.ts
│   │       └── statement.ts
│   ├── app - үндсэн nextjs App Router Бүтцийн folder, үүнд зөвхөн https://nextjs.org/docs/app/building-your-application/routing/colocation заагдсан file-уудыг агуулна
│   ├── components - өрөлтөнд хамааралтай бүхий л component-ууд
│   │   ├── atom - хамгийн доод component-ууд дана дангаараа нэг л үйлдэл хийгдэх
│   │   ├── context - Бүх custom Context component-ууд энд бичигдэнэ (useContext ашигласан)
│   │   ├── modal - бүх modal энд оршино, аяандаа нүүлгэж магадгүй
│   │   ├── molecule - atoms component-оос бүтсэн component ууд жишээлбэл: Profile card дотроо (Image, Name мэт atom-уудаас бүтнэ)
│   │   ├── organism - molecules-ээс бүтцэн том хэмжээний component-ууд, тухайн business logic-ыг агуулсан хэсгүүд
│   │   └── page - яливаа зөвхөн нэг page-тэй хамааралтай component-ууд, ер нь бол app дотор байх component-уудыг задлаад ийшээ нүүлгэсэн
│   ├── lib - component биш function болон бусад code
│   │   ├── data - server талтай хамаарлтай код
│   │   └── middleware - nextjs үндсэн middleware томорсон тул ийшээ задлаад хийсэн
│   ├── messages - i18n орчуулга
│   └── type - api дуудахтай хамааралтайгаас бусад бүх төрлүүд (type)
└── .gitignore - ба бусад project тохиргооны file-ууд
```

## I18n ашиглалт:

install following extensions for VSCode:
I18n-ally https://next-intl-docs.vercel.app/docs/workflows/vscode-integration#i18n-ally

**async** components (server):

```tsx
import { getTranslations } from "next-intl/server";
//...
const t = await getTranslations("global");
```

`getTranslations` нь `i18n-ally`-тай зөв ажиллахгүй байгаа одоогоор.

энгийн components (server & client):

```tsx
import { useTranslations } from "next-intl";
//...
const t = useTranslations("security");
```

Client components (`use client`) нууд дээр заавал гадуур нь Provider-аар wrapлах шаардлагатай. Default-оор бүх translation-уудыг client-руу явуулдаггүй (performance and server load), тиймээс тус бүрт нь wrap хийж явуулна. `login-form-client.tsx` болон `login-form.tsx`-ыг харна уу. Wrapлахдаа тухайн I18n-ын namespace-ээ `global`-ын хамт зааж өгнө:

```tsx
import pick from "lodash/pick";
//...
<NextIntlClientProvider
  messages={
    // … and provide the relevant messages
    pick(messages, ["global", "security"])
  }
>
  <LoginFormClient {...props} />
</NextIntlClientProvider>;
```

# known errors

### type.getCollectionNode is not a function

```
TypeError: type.getCollectionNode is not a function
    at getFullNode.next (<anonymous>)
    at iterateCollection.next (<anonymous>)
    at Generator.next (<anonymous>)
```

Childrenдээ Custom component array авдаг үед өөрийн component хангах үед, жишээлбэл

```ts
import { Select } from "@nextui-org/react";
//...
<Select>
  {(items) => items.map((item) => <NotSelectItem>{item.name}</NotSelectItem>)}
</Select>;
```

шийдэл нь Тухайн `Select` component-ын өөрийн хэрэглэгддэг SelectItem ашиглах ёстой

```ts
import { Select, SelectItem } from "@nextui-org/react";
//...
<Select>
  {(items) => items.map((item) => <SelectItem>{item.name}</SelectItem>)}
</Select>;
```
