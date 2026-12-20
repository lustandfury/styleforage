import React from 'react';
import { cn } from '../../utils/cn';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'brand-outline' | 'secondary' | 'outline' | 'ghost' | 'link' | 'light' | 'icon' | 'icon-danger' | 'chip' | 'chip-selected';
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'icon';
  fullWidth?: boolean;
}

/**
 * Button component - Use this for ALL buttons in the application. See docs/design-system.md for the states every
 * clickable thing needs (cursor, hover, focus, pressed, disabled) and the colour rules behind these variants.
 * 
 * Variants:
 * - primary: Brand blue background, white text (CTAs, primary actions). There is no black button.
 * - brand-outline: Brand blue outline (the primary's partner; .brand-outline-button in index.css handles dark mode)
 * - secondary: Pale brand-blue background (secondary actions)
 * - outline: Bordered, transparent background
 * - ghost: Text only, subtle hover (cancel buttons, tertiary actions)
 * - link: Inline text link style, brand blue, no horizontal padding (inline nav actions)
 * - light: White background, dark text
 * - icon: Icon-only button with subtle hover (edit, preview actions)
 * - icon-danger: Icon-only button with red hover (delete actions)
 * - chip: Unselected selection chip (category filters, season selectors)
 * - chip-selected: Selected selection chip with brand blue background
 * 
 * Sizes:
 * - sm: Small text button
 * - md: Medium text button (default)
 * - lg: Large text button
 * - xl: The marketing pages' 48px call to action (15px semibold)
 * - icon: Square icon button (use with icon/icon-danger variants)
 */
export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  fullWidth = false,
  className = '',
  ...props 
}) => {
  const baseStyles = "inline-flex items-center justify-center rounded-full font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-brand text-white hover:bg-brand-dark",
    'brand-outline': "brand-outline-button",
    secondary: "bg-brand-100 text-brand-900 hover:bg-brand-200",
    outline: "border border-stone-200 bg-transparent hover:bg-stone-50 text-stone-900",
    ghost: "text-brand-600 hover:text-brand-700 hover:bg-brand-50",
    link: "text-brand-600 hover:text-brand-700 !px-0 !bg-transparent",
    light: "bg-white text-stone-900 hover:bg-brand-500 hover:text-white",
    icon: "bg-stone-100 text-stone-500 hover:text-brand-600 hover:bg-brand-50",
    'icon-danger': "bg-stone-100 text-stone-500 hover:text-red-600 hover:bg-red-50",
    chip: "bg-stone-100 text-stone-600 hover:bg-stone-200",
    'chip-selected': "bg-brand-600 text-white hover:bg-brand-700",
  };

  const sizes = {
    sm: "h-8 px-3 text-sm",
    md: "h-9 px-4 py-2",
    lg: "h-10 px-8 text-lg",
    xl: "h-12 gap-2 px-6 text-[15px] font-semibold",
    icon: "h-9 w-9 p-2",
  };

  return (
    <button
      className={cn(baseStyles, variants[variant], sizes[size], fullWidth && 'w-full', className)}
      {...props}
    >
      {children}
    </button>
  );
};