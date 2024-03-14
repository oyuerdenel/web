import { Button as NextUIButton } from '@nextui-org/react';
import { useTheme } from 'next-themes'
import clsx from 'clsx';

export default function Button(props: any) {
    const { resolvedTheme } = useTheme();

    return <NextUIButton className={clsx(`border-red-200`,
        {
            'bg-red-400': resolvedTheme === 'irgen'
        })} {...props} />
}
