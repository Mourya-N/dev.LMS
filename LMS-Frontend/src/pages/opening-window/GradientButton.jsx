import React from 'react';

const GradientButton = ({
  text,
  onClick,
  variant = 'primary',
  Icon,
  className = ''
}) => {
  const baseClasses = "group relative px-6 py-3 sm:px-8 sm:py-3.5 rounded-xl font-bold uppercase tracking-wider text-xs sm:text-xs transition-all duration-300 transform active:scale-95 focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer";
  
  const variantClasses = {
    primary: "bg-primary text-white hover:bg-primary/95 shadow-sm border border-primary",
    secondary: "bg-white text-primary border border-primary/20 hover:border-primary/40 hover:bg-primary/5 shadow-sm"
  };

  return (
    <button
      onClick={onClick}
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
    >
      <div className="flex items-center justify-center gap-2 sm:gap-2.5">
        {Icon && (
          <Icon 
            size={14} 
            className="transition-transform duration-300 group-hover:scale-110" 
          />
        )}
        <span className="whitespace-nowrap font-bold">{text}</span>
      </div>
    </button>
  );
};

export default GradientButton;