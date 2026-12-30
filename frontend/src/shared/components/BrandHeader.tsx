import React from 'react';
import { Home } from 'lucide-react';
import { Link } from 'react-router-dom';

interface BrandHeaderProps {
  subtitle?: string;
  className?: string;
  onDark?: boolean;
}

export const BrandHeader: React.FC<BrandHeaderProps> = ({ 
  subtitle = "Property Management", 
  className = "",
  onDark = false,
}) => {
  return (
    <Link to="/" className={`flex items-center space-x-3 group ${className}`}>
      <div className="w-9 h-9 rounded-xl bg-[var(--primary)] flex items-center justify-center text-[var(--primary-foreground)] shadow-sm transition-colors">
        <Home className="w-5 h-5" />
      </div>
      <div>
        <h1 className={`text-sm font-bold tracking-tight leading-none transition-colors ${onDark ? 'text-[var(--sidebar-foreground)]' : 'text-[var(--text-primary)]'}`}>
          House Of Dreams
        </h1>
        <p className={`text-[11px] font-medium mt-0.5 leading-none ${onDark ? 'text-[var(--sidebar-muted)]' : 'text-[var(--text-muted)]'}`}>
          {subtitle}
        </p>
      </div>
    </Link>
  );
};
