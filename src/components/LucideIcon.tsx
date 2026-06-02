import React from 'react';
import * as Lucide from 'lucide-react';

interface IconProps {
  name: string;
  className?: string;
  size?: number;
}

export default function LucideIcon({ name, className, size = 20 }: IconProps) {
  const IconComponent = (Lucide as any)[name];
  if (IconComponent) {
    return <IconComponent className={className} size={size} />;
  }
  return <Lucide.Calculator className={className} size={size} />;
}
