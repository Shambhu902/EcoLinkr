import React from 'react';
import { Spinner } from './Spinner';

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  loadingText?: string;
}

export function LoadingButton({ loading = false, loadingText, disabled, children, className = 'btn-primary', ...rest }: Props) {
  return (
    <button
      {...rest}
      className={className}
      disabled={disabled || loading}
      aria-busy={loading}
    >
      {loading && <Spinner className="w-4 h-4" />}
      <span>{loading && loadingText ? loadingText : children}</span>
    </button>
  );
}
