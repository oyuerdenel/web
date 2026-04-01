import { Skeleton } from "@heroui/react";

export default function TransactionFormSkeleton() {
  return (
    <div className="w-full space-y-5">
      <div className="space-y-2">
        <Skeleton className="h-4 w-28 rounded-lg" />
        <Skeleton className="h-12 w-full rounded-xl" />
      </div>

      <div className="space-y-2">
        <Skeleton className="h-4 w-32 rounded-lg" />
        <Skeleton className="h-12 w-full rounded-xl" />
      </div>

      <div className="space-y-2">
        <Skeleton className="h-4 w-36 rounded-lg" />
        <Skeleton className="h-12 w-full rounded-xl" />
      </div>

      <div className="space-y-2">
        <Skeleton className="h-4 w-24 rounded-lg" />
        <Skeleton className="h-12 w-full rounded-xl" />
      </div>

      <div className="space-y-2">
        <Skeleton className="h-4 w-40 rounded-lg" />
        <Skeleton className="h-24 w-full rounded-xl" />
      </div>

      <div className="flex justify-end pt-2">
        <Skeleton className="h-12 w-36 rounded-xl" />
      </div>
    </div>
  );
}