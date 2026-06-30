import React from 'react';
import { getInitials } from '../../utils/formatUtils';

interface UserAvatarProps {
  name: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses = {
  sm: 'w-8 h-8 text-sm',
  md: 'w-10 h-10 text-sm',
  lg: 'w-16 h-16 text-xl',
};

const UserAvatar: React.FC<UserAvatarProps> = ({
  name,
  size = 'md',
  className = 'bg-gradient-to-r from-blue-500 to-purple-600'
}) => {
  return (
    <div className={`${sizeClasses[size]} ${className} rounded-full flex items-center justify-center`}>
      <span className="text-white font-medium">
        {getInitials(name)}
      </span>
    </div>
  );
};

export default UserAvatar;
