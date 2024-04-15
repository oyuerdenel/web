import { Suspense } from 'react';
import Search  from './search';
import StatementList from './table';
import { StatementRequestBody } from '@/lib/data/types';
export default async function Page
({
  searchParams,
}: {
  searchParams?: StatementRequestBody;
}) {
  const account_no = searchParams?.account_no || '';
  const start_date = searchParams?.start_date || '2024-04-08';
  const end_date = searchParams?.end_date || '2024-04-12';
  
  const page = searchParams?.page || 1;
  const page_size = searchParams?.page_size || 50;

  return (
    <div className="w-full">
      <div className="mt-4 flex items-center justify-between gap-2 md:mt-8">
        <Search start_date={start_date} end_date={end_date} />
      </div>
      <Suspense key={account_no+start_date+end_date+page+page_size} fallback={<h2>Loading...</h2>}>
        <StatementList account_no={account_no} start_date={start_date} end_date={end_date} page={page} page_size={page_size}/>
      </Suspense>
    </div>
  );
}


