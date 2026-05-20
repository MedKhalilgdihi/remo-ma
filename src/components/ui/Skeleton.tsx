import { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** Predefined shapes */
  variant?: 'text' | 'circle' | 'rect';
  width?: string | number;
  height?: string | number;
}

export default function Skeleton({
  variant = 'rect',
  width,
  height,
  className,
  style,
  ...props
}: SkeletonProps) {
  return (
    <div
      className={cn(
        'skeleton',
        variant === 'circle' && 'rounded-full',
        variant === 'text' && 'rounded h-4',
        variant === 'rect' && 'rounded-[var(--radius-md)]',
        className
      )}
      style={{
        width: width,
        height: height,
        ...style,
      }}
      {...props}
    />
  );
}

/** Skeleton for a product card */
export function ProductCardSkeleton() {
  return (
    <div className="card-remo p-3 space-y-3">
      <Skeleton variant="rect" className="w-full aspect-square" />
      <div className="space-y-2">
        <Skeleton variant="text" className="w-3/4" />
        <Skeleton variant="text" className="w-1/2" />
        <Skeleton variant="text" className="w-1/3 h-5" />
      </div>
    </div>
  );
}
