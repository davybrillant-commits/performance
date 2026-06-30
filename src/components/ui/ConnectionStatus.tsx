import React from 'react';
import { Wifi, WifiOff } from 'lucide-react';

interface ConnectionStatusProps {
  status: 'connected' | 'disconnected' | 'checking';
  connectedLabel?: string;
  disconnectedLabel?: string;
}

const ConnectionStatus: React.FC<ConnectionStatusProps> = ({
  status,
  connectedLabel = 'Connecte',
  disconnectedLabel = 'Hors ligne'
}) => {
  return (
    <div className="flex items-center space-x-2">
      <div className={`w-2 h-2 rounded-full ${
        status === 'connected' ? 'bg-green-500 animate-pulse' : 'bg-red-500'
      }`}></div>
      <span className="text-xs text-gray-500 dark:text-gray-400">
        {status === 'connected' ? (
          <span className="flex items-center">
            <Wifi className="w-3 h-3 mr-1" />
            {connectedLabel}
          </span>
        ) : (
          <span className="flex items-center">
            <WifiOff className="w-3 h-3 mr-1" />
            {disconnectedLabel}
          </span>
        )}
      </span>
    </div>
  );
};

export default ConnectionStatus;
