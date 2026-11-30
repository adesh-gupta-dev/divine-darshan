import * as React from 'react';
import {Slot} from '@radix-ui/react-slot';
import {clsx} from 'clsx';
import {twMerge} from 'tailwind-merge';

export function Button({asChild=false,variant='primary',className,...props}:React.ButtonHTMLAttributes<HTMLButtonElement>&{asChild?:boolean;variant?:'primary'|'outline'|'quiet'}){const Comp=asChild?Slot:'button';return <Comp className={twMerge(clsx('btn',`btn-${variant}`,className))} {...props}/>}
