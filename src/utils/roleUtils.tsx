import React from 'react';
import { Shield, Users, User as UserIcon } from 'lucide-react';

export function getRoleColor(role: string): string {
  switch (role) {
    case 'super_admin':
      return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
    case 'admin':
      return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
    case 'manager':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
    case 'agent':
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
  }
}

export function getRoleIcon(role: string): React.ReactElement {
  switch (role) {
    case 'super_admin':
      return <Shield className="w-4 h-4 text-red-600" />;
    case 'admin':
      return <Shield className="w-4 h-4 text-purple-600" />;
    case 'manager':
      return <Users className="w-4 h-4 text-blue-600" />;
    case 'agent':
      return <UserIcon className="w-4 h-4 text-green-600" />;
    default:
      return <UserIcon className="w-4 h-4 text-gray-600" />;
  }
}
