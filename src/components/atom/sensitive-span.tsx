"use client";
import { ReactNode } from "react";
import WithSensitivity from "./with-sensitivity";

export default function SensitiveSpan(props: any) {
  const _Span = WithSensitivity((props: any) => <span {...props} />);

  return <_Span {...props} />;
}
