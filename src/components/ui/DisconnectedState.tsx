import React from 'react';
import { WifiOff } from 'lucide-react';

interface DisconnectedStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

const DisconnectedState: React.FC<DisconnectedStateProps> = ({
  title = 'Connexion Firebase echouee',
  message = 'Impossible de se connecter a la base de donnees.',
  onRetry
}) => {
  return (
    <div className="p-6 flex items-center justify-center min-h-96">
      <div className="text-center">
        <WifiOff className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          {title}
        </h3>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          {message}
        </p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Reessayer
          </button>
        )}
      </div>
    </div>
  );
};

export default DisconnectedState;
