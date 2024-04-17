import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton, Card } from "@nextui-org/react";
export default function skeleton() {
  return (
    <div>
      <Card>
        <Table className="border-0 border-b-0">
          <TableHeader>
            <TableRow className="border-b-0">
              <TableCell>
                <Skeleton className="h-3 w-3/5 rounded-md bg-gradient-to-r from-indigo-500" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-3 w-3/5 rounded-md" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-3 w-3/5 rounded-md" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-3 w-3/5 rounded-md" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-3 w-3/5 rounded-md" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-3 w-3/5 rounded-md" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-3 w-3/5 rounded-md" />
              </TableCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from(new Array(5)).map((_, index) => (
              <TableRow className="border-b-0 p-4 text-14" key={index}>
                <TableCell>
                  <Skeleton className="h-3 w-3/5 rounded-md" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-3 w-3/5 rounded-md" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-3 w-3/5 rounded-md" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-3 w-3/5 rounded-md" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-3 w-3/5 rounded-md" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-3 w-3/5 rounded-md" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
