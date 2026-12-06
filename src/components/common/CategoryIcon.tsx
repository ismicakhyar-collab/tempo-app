import React from 'react';
import {
  Briefcase,
  Building2,
  Car,
  CreditCard,
  HeartHandshake,
  Home,
  ShoppingBag,
  Tag,
  User,
  Users,
  Utensils,
  Wallet,
} from 'lucide-react';

interface CategoryIconProps {
  icon?: string;
  color?: string;
  size?: number;
  className?: string;
}

const ICON_MAP: Record<string, React.FC<{ size?: number; className?: string }>> = {
  User,
  Users,
  Home,
  ShoppingBag,
  Briefcase,
  Wallet,
  CreditCard,
  HeartHandshake,
  Building2,
  Utensils,
  Car,
  Tag,
};

export const CategoryIcon: React.FC<CategoryIconProps> = ({
  icon = 'Tag',
  color = '#1D63FF',
  size = 18,
  className = '',
}) => {
  const IconComponent = ICON_MAP[icon] || Tag;

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-xl ${className}`}
      style={{
        backgroundColor: `${color}18`,
        color,
      }}
    >
      <IconComponent size={size} />
    </div>
  );
};
