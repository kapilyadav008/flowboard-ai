import { forwardRef } from 'react';

const VARIANT_CLASSES = {
  primary:
    'bg-primary text-primary-foreground hover:bg-primary/90 border border-transparent shadow-2xs',
  outline:
    'bg-card text-foreground border border-border hover:bg-accent hover:text-accent-foreground shadow-2xs',
  ghost:
    'bg-transparent text-foreground hover:bg-accent hover:text-accent-foreground border border-transparent',
  destructive:
    'bg-destructive/10 text-destructive hover:bg-destructive/20 border border-destructive/20',
  destructiveSolid:
    'bg-destructive text-white hover:bg-destructive/90 border border-transparent shadow-2xs',
};

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-9 px-3.5 text-sm gap-2',
  icon: 'size-8 p-0 justify-center',
  iconSm: 'size-7 p-0 justify-center',
};

export const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', type = 'button', className = '', ...props },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      className={`inline-flex shrink-0 items-center justify-center rounded-md font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    />
  );
});
