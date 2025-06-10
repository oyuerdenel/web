import { useTranslations } from "next-intl";
import { TableCell, TableRow } from "../ui/table";
export default function TableEmpty(){
    const t = useTranslations("statement")
    return(
        <TableRow>
            <TableCell className="h-48 text-center">{t("empty")}</TableCell>
        </TableRow>
    )
}