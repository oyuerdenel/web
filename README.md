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
│   │   ├── data - server талтай хамааралтай код
│   │   └── middleware - nextjs үндсэн middleware томорсон тул ийшээ задлаад хийсэн
│   ├── messages - i18n орчуулга
│   └── type - api дуудахтай хамааралтайгаас бусад бүх төрлүүд (type)
└── .gitignore - ба бусад project тохиргооны file-ууд
```

нийтдээ frontend/backend nextjs болон үндсэн api backend гэсэн 3 талтай. Api backend-тэй харьцаж байгаа код нь `src/lib/data` дотор агуулагдана, api backend-руу хэзээ ч шууд client талаас дуудахгүй тул, nextjs-ын backend буюу `src/action` дотор api-г дуудна, nextjs client талаас зөвхөн `src/action`-аар дамжуулан өгөгдөлөө татна.

ApiResponse бүтэц нь api backend-ын үндсэн type, энэ хариултыг `action` дотроо боловсруулж `dataResponse` болон `errorResponse` function-уудаар `BogdResponse` төрөлрүү хөрвүүлнэ. Client талдаа BogdResponse-ыг дахин боловсруулж `processResponse` function-аар data гаргаж авна.

Нарийн том бүтэцтэй ApiResponse-уудыг `src/lib/data/types.ts` дотор

```
api ---ApiResponse---> nextjs/backend (src/actions) ---BogdResponse---> nextjs/frontend
```


## nextjs

### server actions

React-ын mod-нд байхгүй тул

- Component зурахгүй (no tsx)
- client lib-ууд ажиллахгүй (react-cookie гэх мэт)
- hooks байхгүй
- цэвэр сэрвэр function болон class-ууд
- заавал `"use server"` болгож тодорхойлно

```ts
"use server";
// non arrow function example
export async function doSomethingServerSide(formData) {
  console.log(formData.get("username"));
  return { success: true, message: "Wow! it works" };
}

// arrow function example
export const doSomethingElseServerSide = async () => {
  return { success: true, message: "Wow! it works" };
};
```

usage:

```tsx
"use client";
export function SomeComponent() {
  return <form action={doSomethingServerSide}></form>;
}

export function SomeOtherComponent() {
  useEffect(() => {
    doSomethingElseServerSide().then((returnValue) => {
      console.log(returnValue.message);
    });
  }, []);
  return <div></div>;
}
```

### server component non-async буюу shared component:

- server дээрээ ч client дээр ч ажиллана renderлэгдэнэ
- hooks ажиллана (useTranslations, useMessage)
- client үйлдлүүд ажиллахгүй (useState, useEffect)

```tsx
export default function Page() {
  const t = useTranslations("global");
  return <div>{t("ehlo world")}</div>;
}
```

### server component async, server components

React талдаа их боогдмол component тул аль болох shared-ыг ашиглахыг хичээх

- өөр дээрээ шууд data load хийнэ, useEffect хэрэглэхгүй болохоор.
- hooks ажиллахгүй
- client үйлдлүүд ажиллахгүй

```tsx
import { getServerSession } from "next-auth/next";
import { getTranslations } from "next-intl/server";

export default async function Page() {
  const data = await doSomethingElseServerSide();
  const session = await getServerSession();
  const t = await getTranslations("global");
  return <div>{t("ehlo world")}</div>;
}
```

### client component

үндсэн React component

- hooks ажиллана
- бүх useState, useEffect ажиллана
- animation үйлдэл хийх зэрэг үед хэрэглэнэ
- client талын (browser) дээр харагдах юмнуудыг хийх зорилгогоор ашиглана (client side form validation гэх мэт)
- заавал `"use client"` тавина.

```tsx
"use client";
export const SomeClientComponent = () => {
  const [magic, setMagic] = useState("~~~");
  useEffect(() => {
    doSomethingServerSide().then((data) => {
      setMagic(data.message);
    });
  });

  return <div>{magic}</div>;
};
```

## I18n ашиглалт:

дараах extensions VSCode дээр суулгана:
[I18n-ally](https://next-intl-docs.vercel.app/docs/workflows/vscode-integration#i18n-ally)

### **async** components (server):

```tsx
import { getTranslations } from "next-intl/server";
//...
const t = await getTranslations("global");
```

`getTranslations` нь `i18n-ally`-тай зөв ажиллахгүй байгаа одоогоор.

### shared components (server & client):

```tsx
import { useTranslations } from "next-intl";
//...
const t = useTranslations("security");
```

### client components

Default-оор бүх translation-уудыг client-руу явуулдаггүй (performance and server load). Тиймээс янз бүрийн аргаар translation хийнэ. [next-intl server/client components](https://next-intl-docs.vercel.app/docs/environments/server-client-components)-ыг doc-ыг сайтар уншина уу.

Дотроо олон шийдэлтэй бөгөөд хамгийн зөв шийдлийн эрэмбээр (best practice)

- Орчуулагдсан үгнүүдээ client component-руу props-оор дамжуулах
- (2 дах шийдлийг ойлгоогүй)
- Client component-ыг NextIntlClientProvider-аар wrapлах. (энэ үйлдэл зөвхөн shared component-ээс хийх боломжтой hooks ашигладаг болохоор, async component-ээс хийх боломжгүй)
- Бүх орчуулгыг шууд client-руу бүрэн wrapлаж дамжуулах (nextjs-ын үндсэн зарчимтай бүрэн зөрчилддөг арга болохоор хийхгүй)

Shared component-ээс буюу non-async component-уудаас client components (`use client`) нууд дээр гадуур нь Provider-аар wrapлах хийхэд болно. Тиймээс тус бүрт нь wrap хийж явуулна. `withTranslationsProvider`-ыг харна уу. Wrapлахдаа тухайн I18n-ын namespace-ээ `global`-ын хамт зааж өгнө:

```tsx
import { ForgotPasswordForm, withTranslationsProvider } from "@/components";

export default function NonAsyncPage() {
  const TranslatedForgotPasswordForm = withTranslationsProvider(
    ForgotPasswordForm,
    ["global", "security"]
  );
  return <div>{TranslatedForgotPasswordForm}</div>;
}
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
import { Select } from "@heroui/react";
//...
<Select>
  {(items) => items.map((item) => <NotSelectItem>{item.name}</NotSelectItem>)}
</Select>;
```

шийдэл нь Тухайн `Select` component-ын өөрийн хэрэглэгддэг SelectItem ашиглах ёстой

```ts
import { Select, SelectItem } from "@heroui/react";
//...
<Select>
  {(items) => items.map((item) => <SelectItem>{item.name}</SelectItem>)}
</Select>;
```
