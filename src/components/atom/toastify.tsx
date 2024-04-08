
"use client";
import { Toaster, toast } from 'sonner'
import { Button } from "@/components/atom";
import { clearRatesCache } from "@/actions/test";

export default function Toastifiee() {
  return (
    <div>
      <Toaster
        position='top-left' />
      <button onClick={() => toast('My first toast')}>
        Give me a toast
      </button>
      
      <Button onClick={()=>{clearRatesCache()}}>revalidate</Button>
    </div>
  );
};



