import { Input, InputProps,} from '@nextui-org/react';
import { useTheme } from 'next-themes';
export default function bogdInput({ radius, children, className, ...props }: InputProps) {
  const { resolvedTheme } = useTheme();
  if(!radius && resolvedTheme==='irgen') {
    radius = 'none';
  }
  return (
    <Input
      className={className}
      radius={resolvedTheme==='irgen'? 'none' : 'sm'}
      {...props}
    >
      {children}
    </Input>
  )
}
