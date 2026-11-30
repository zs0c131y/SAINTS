import * as React from 'react';
import { cn } from '@/lib/utils';

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'h-12 w-full min-w-0 rounded-full border border-line bg-white px-5 text-[0.95rem] text-ink transition-[border-color,box-shadow] outline-none placeholder:text-mute focus-visible:border-ink focus-visible:ring-4 focus-visible:ring-signal/30',
        className,
      )}
      {...props}
    />
  );
}

export { Input };
