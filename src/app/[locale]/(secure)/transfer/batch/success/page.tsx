export default function Page({ searchParams }: { searchParams: any }) {
  return <div className="text-success">{searchParams?.message}</div>;
}
