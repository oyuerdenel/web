'use client';
import { useSearchParams, usePathname, useRouter } from 'next/navigation';
import { SubmitButton } from '@/components/atom';
export default function Search({ start_date, end_date  }: { start_date:string, end_date:string }) {

  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();
  function handleSearch(e: React.FormEvent) {
    
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const params = new URLSearchParams(searchParams);
    if (formData) {
        params.set('account_no', formData.get("account_no")?.toString() || "");
        params.set('start_date', formData.get("start_date")?.toString() || "");
        params.set('end_date', formData.get("end_date")?.toString() || "");
      } else {
        params.delete('account_no');
      }
      replace(`${pathname}?${params.toString()}`);

      return false;
  }
 
  return (
    <div className="relative flex flex-1 flex-shrink-0">
      <form onSubmit={handleSearch}>
        <label htmlFor="search" className="sr-only">
          Search
        </label>
        <input
          className="peer block w-full rounded-md border border-gray-200 py-[9px] pl-10 text-sm outline-2 placeholder:text-gray-500"
          placeholder="дансны дугаар"
          defaultValue={searchParams.get('account_no')?.toString()}
          name='account_no'
        />
        <input
          className="peer block w-full rounded-md border border-gray-200 py-[9px] pl-10 text-sm outline-2 placeholder:text-gray-500"
          placeholder={end_date}
          defaultValue={start_date}
          name='start_date'
        />
        <input
          className="peer block w-full rounded-md border border-gray-200 py-[9px] pl-10 text-sm outline-2 placeholder:text-gray-500"
          placeholder={end_date}
          defaultValue={end_date}
          name='end_date'
        />
        <SubmitButton type='submit' color="primary">
          хайх
        </SubmitButton>
      </form>
    </div>
  );
}