import { forwardRef } from "react";
import withCutString from "./with-cut-string";

const forwardedSpan = forwardRef<
  HTMLSpanElement,
  React.HTMLAttributes<HTMLSpanElement>
>((props, ref) => {
  return <span ref={ref} {...props} />;
});

forwardedSpan.displayName = "ForwardedSpan";

const ShortenedSpan = withCutString(forwardedSpan);

export default ShortenedSpan;
