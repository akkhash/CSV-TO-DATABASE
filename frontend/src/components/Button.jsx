import React from 'react';
import { cn } from '../utils/cn';
import { FiLoader } from 'react-icons/fi';

export const Button = ({ children, className, variant = 'primary', isLoading, ...props }) => {

    const baseClass = variant === 'primary' ? 'btn' : 'btn-secondary';

    return (
        <button
            className={cn(baseClass, className, isLoading && 'opacity-70 cursor-not-allowed')}
            disabled={isLoading || props.disabled}
            {...props}
        >
            {isLoading && <FiLoader className="animate-spin -ml-1 mr-2 h-4 w-4" />}
            {children}
        </button>
    );
};
