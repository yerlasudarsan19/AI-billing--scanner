import React from 'react';
import { cn } from '@/src/lib/utils';
import { motion, HTMLMotionProps } from 'motion/react';

interface ButtonProps extends HTMLMotionProps<"button"> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, children, ...props }, ref) => {
    const baseStyles = "inline-flex items-center justify-center rounded-2xl font-semibold transition-colors focus:outline-none disabled:opacity-50 disabled:pointer-events-none";
    
    const variants = {
      primary: "bg-gradient-to-r from-accent-primary to-[#8A84FF] text-white shadow-lg shadow-accent-primary/20",
      secondary: "bg-bg-glass-heavy text-text-primary border border-border-glass hover:bg-white/10",
      danger: "bg-accent-red/10 text-accent-red hover:bg-accent-red/20",
      ghost: "bg-transparent text-text-secondary hover:text-text-primary hover:bg-bg-glass",
    };
    
    const sizes = {
      sm: "h-9 px-4 text-sm",
      md: "h-14 px-6 text-[17px]",
      lg: "h-16 px-8 text-lg",
    };

    return (
      <motion.button
        ref={ref}
        whileTap={{ scale: 0.97 }}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={isLoading || props.disabled}
        {...props}
      >
        {isLoading ? (
          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : children}
      </motion.button>
    );
  }
);
Button.displayName = "Button";
