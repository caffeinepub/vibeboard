import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface NoirCardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

export default function NoirCard({ children, className, onClick }: NoirCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'border-2 border-foreground bg-background p-4 transition-all',
        onClick && 'cursor-pointer hover:bg-foreground hover:text-background',
        className
      )}
    >
      {children}
    </div>
  );
}
