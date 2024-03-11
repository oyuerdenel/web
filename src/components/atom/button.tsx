import { Button } from '@nextui-org/react';
import { useTheme } from 'next-themes'
import clsx from 'clsx';
export default function customButton(props: any) {
    const { resolvedTheme } = useTheme()
    return <Button className={clsx(`border-red-200`,
        {
            'bg-red-400': resolvedTheme === 'irgen'
        })} {...props} />
}
