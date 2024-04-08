
"use client";
import { Toaster, toast } from 'sonner'
import { Button } from "@/components/atom";
import { clearRatesCache } from "@/actions/test";

export default function Toastifiee({ description }: { description: any }) {
  console.log("description",description);
  toast(description);
  return (
    <div>
      <Toaster
        position='top-left' />
    </div>
  );
};



