import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full font-mono text-[0.6875rem] font-medium tracking-[0.1em] uppercase [&_svg]:size-3',
  {
    variants: {
      variant: {
        default: 'border border-line bg-white px-3 py-1.5 text-ink',
        dark: 'border border-white/15 bg-white/8 px-3 py-1.5 text-white/80 backdrop-blur',
        signal: 'bg-signal px-3 py-1.5 text-ink',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

function Badge({ className, variant, ...props }: React.ComponentProps<'span'> & VariantProps<typeof badgeVariants>) {
  return <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
