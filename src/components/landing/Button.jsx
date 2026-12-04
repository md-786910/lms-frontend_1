import React from 'react';

const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className = '',
  ...props 
}) => {
  const baseStyles = 'font-medium rounded-full transition-colors flex items-center gap-2 justify-center';
  
  const variants = {
    primary: 'bg-lp-primary text-white shadow-[0_1px_2px_rgba(37,99,235,.25)] hover:bg-lp-primary-hover',
    secondary: 'bg-lp-surface text-lp-primary-ink border border-lp-border shadow-xs hover:bg-lp-primary-soft',
    outline: 'bg-transparent text-white border border-white/40 hover:bg-white/10',
    ghost: 'bg-transparent text-lp-ink-muted hover:bg-lp-hover hover:text-lp-ink',
  };

  const sizes = {
    sm: 'h-8 px-3 text-[13px]',
    md: 'h-10 px-4 text-sm',
    lg: 'h-12 px-6 text-[15px]',
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
