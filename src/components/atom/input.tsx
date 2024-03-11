import { Input } from '@nextui-org/react';
import { useTheme } from 'next-themes'
import React, { useEffect, useState } from 'react';
import clsx from 'clsx';

export default function customInput(  ) {

    const { resolvedTheme } = useTheme()

    return <Input className={`${resolvedTheme === 'irgen' ? 'border-red-200': '' }`} />
    
}