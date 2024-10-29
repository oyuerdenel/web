import { Tooltip } from "@nextui-org/react";
const withCutString = (Component: any) =>
  (({
    showArrow = false,
    maxLength,
    children,
    ...props
  }: {
    children: string;
    maxLength: number;
    showArrow?: boolean;
    content?: string;
  }) => {
    if (children && children.length > maxLength) {
      return (
        <Tooltip showArrow={showArrow} content={children}>
          <Component {...props}>
            {children.substring(0, maxLength - 1)}…
          </Component>
        </Tooltip>
      );
    }
    return <Component {...props}>{children}</Component>;
  }) as (props: any) => JSX.Element;

export default withCutString;
