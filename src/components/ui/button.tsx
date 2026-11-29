import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { cn } from '@/lib/utils';

/**
 * shadcn/ui Button on the SAINTS palette: gold primary, navy, soft ghost, and an outline for dark
 * backgrounds. Use `asChild` to render a Next.js <Link>. A trailing arrow icon nudges right on hover
 * (give it `data-arrow`).
 */
export const buttonVariants = cva(
  "group/btn inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-sm font-semibold leading-none transition-colors duration-200 outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3 [&_[data-arrow]]:transition-transform [&_[data-arrow]]:duration-300 hover:[&_[data-arrow]]:translate-x-0.5",
  {
    variants: {
      variant: {
        default: 'bg-accent-400 text-primary-950 hover:bg-accent-500',
        navy: 'bg-primary-700 text-white hover:bg-primary-950',
        ghost: 'border border-primary-600/25 bg-primary-50/80 text-primary-700 hover:border-primary-600 hover:bg-primary-600 hover:text-white',
        outline: 'border border-white/45 bg-transparent text-white hover:bg-white hover:text-primary-950',
      },
      size: {
        default: 'px-5 py-[11px] text-sm',
        lg: 'px-7 py-[15px] text-[0.9375rem]',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

function Button({
  className, variant, size, asChild = false, ...props
}: React.ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'button';
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export { Button };
