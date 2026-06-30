import React from 'react';
import { Users } from 'lucide-react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  message?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  message
}) => {
  return (
    <div className="text-center py-12">
      <div className="mx-auto mb-4">
        {icon || <Users className="w-16 h-16 text-gray-400 mx-auto" />}
      </div>
      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
        {title}
      </h3>
      {message && (
        <p className="text-gray-600 dark:text-gray-400">
          {message}
        </p>
      )}
    </div>
  );
};

export default EmptyState;
