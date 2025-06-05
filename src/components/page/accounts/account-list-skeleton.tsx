import { Card, CardBody, CardFooter, CardHeader, Skeleton } from "@heroui/react";
import { cn } from "@/lib/tailwindUtils";
import { useTranslations } from "next-intl";
export default function AccountListSkeleton() {
  const t = useTranslations('global')
  return(
    <div className=" my-sm w-full ">
      <div className="gap-xs px-md">
        <div className="py-sm font-bold">{t('greeting')}</div>
        <div className="flex flex-row gap-md py-sm">
          {Array.from({ length: 3 }, (v, i) => (
            <Card
              key={i}
              isHoverable
              className="group w-[18.75rem] bg-content2 px-lg py-md gap-sm"
              shadow="none"
              classNames={{
                base: cn(
                  "border-1 border-b-content3",
                  "data-[hover=true]:!border-transparent",
                  "data-[hover=true]:!border-primary"
                ),
              }}
            >
              <CardHeader className="p-0">
                <Skeleton className="h-3 w-2/5 rounded-lg" />
              </CardHeader>
              <CardBody className="flex flex-row items-center p-0 gap-sm">
                <Skeleton className="h-lg w-lg rounded-lg" />
                <Skeleton className="h-3 w-2/5 rounded-lg" />
              </CardBody>
            </Card>
          ))}
        </div>
      </div>
      <div className="flex flex-row gap-xl my-sm mx-md">
        {Array.from({ length: 3 }, (v, i) => (
          <div className="space-y-md flex-1 py-sm" key={i}>
            <Skeleton className="h-mmd w-1/6 rounded-lg" />
              <ul className="space-y-md" key={i}>
                {Array.from({ length: 3 }, (v: number, i: number) => (
                  <Card
                    key={i}
                    as="div"
                    disableRipple
                    fullWidth
                    isHoverable
                    className="group"
                    classNames={{
                      base: cn(
                        "border-content3 border-1",
                        "data-[hover=true]:!border-transparent",
                        "data-[hover=true]:!border-b-primary"
                      ),
                    }}
                  >
                    <CardHeader
                      className={cn(
                        "flex flex-row justify-between items-center gap-xs px-md py-ssm",
                        "group-hover:bg-primary group-hover:text-primary-foreground",
                        "group-focus-within:bg-primary group-focus-within:text-primary-foreground"
                      )}
                    >
                      <div className="w-full flex flex-col gap-2">
                        <Skeleton className="h-3 w-1/3 rounded-lg"/>
                        <Skeleton className="h-3 w-1/4 rounded-lg"/>
                      </div>
                    </CardHeader>
                    <CardBody
                      className={cn(
                        "flex flex-row items-center justify-between gap-xs py-ssm px-md",
                        "gap-xs py-ssm px-md",
                        "group-hover:bg-background",
                        "group-focus-within:bg-background"
                      )}
                    >
                      <div className="w-full flex flex-col gap-2">
                        <Skeleton className="h-3 w-1/6 rounded-lg"/>
                        <Skeleton className="h-3 w-1/4 rounded-lg"/>
                      </div>
                    </CardBody>
                  </Card>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}