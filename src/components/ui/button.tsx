import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { cn } from '@/lib/utils';

/**
 * shadcn/ui Button. `signal` is the one gold call to action, `ink` the dark solid, `outline`/`glass` sit on
 * light/dark surfaces. Use `asChild` with a Next.js <Link>; give a trailing icon `data-arrow` to make it nudge on hover.
 */
export const buttonVariants = cva(
  "group/btn relative inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-[background-color,color,border-color,box-shadow,transform] duration-300 ease-out-expo outline-none select-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-ink disabled:pointer-events-none disabled:opacity-50 active:scale-[0.97] [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_[data-arrow]]:transition-transform [&_[data-arrow]]:duration-300 hover:[&_[data-arrow]]:translate-x-0.5",
  {
    variants: {
      variant: {
        signal: 'bg-signal text-ink hover:bg-[#ffc94d] hover:shadow-[0_8px_32px_-6px_rgba(245,184,46,0.55)]',
        ink: 'bg-ink text-white hover:bg-ink-3',
        outline: 'border border-ink/20 bg-transparent text-ink hover:border-ink hover:bg-ink hover:text-white',
        glass: 'border border-white/20 bg-white/8 text-white backdrop-blur-md hover:border-white/50 hover:bg-white/16',
        ghost: 'text-ink hover:bg-ink/6',
      },
      size: {
        sm: 'h-9 px-4 text-sm',
        default: 'h-11 px-6 text-sm',
        lg: 'h-13 px-8 text-[0.95rem]',
      },
    },
    defaultVariants: { variant: 'signal', size: 'default' },
  },
);

function Button({
  className, variant, size, asChild = false, ...props
}: React.ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'button';
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export { Button };
