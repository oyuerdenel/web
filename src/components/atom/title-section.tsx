import { ReactNode } from "react";
import Title from "./title";

export default function TitleSection({ children }: { children: ReactNode }) {
  return <Title className="text-sm uppercase">{children || "\u00A0"}</Title>;
}
