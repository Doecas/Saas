import React from 'react';
import { MessageSquare, FileText, Package, Calendar } from 'lucide-react';

const HistoryPanel = ({ history }) => {
  const getIcon = (type) => {
    switch (type) {
      case 'social':
        return <MessageSquare className="w-5 h-5" />;
      case 'article':
        return <FileText className="w-5 h-5" />;
      case 'product':
        return <Package className="w-5 h-5" />;
      default:
        return <FileText className="w-5 h-5" />;
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTypeLabel = (type, platform) => {
    if (type === 'social' && platform) {
      return `${platform.charAt(0).toUpperCase() + platform.slice(1)} Post`;
    }
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6" data-testid="history-panel">
      <h3 className="text-xl font-bold text-gray-800 mb-4">Recent History</h3>
      
      {history.length === 0 ? (
        <p className="text-gray-500 text-center py-8">No generations yet</p>
      ) : (
        <div className="space-y-3 max-h-[calc(100vh-250px)] overflow-y-auto">
          {history.map((item, index) => (
            <div
              key={item.id}
              className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition cursor-pointer"
              data-testid={`history-item-${index}`}
            >
              <div className="flex items-start space-x-3">
                <div className="text-purple-600 mt-1">
                  {getIcon(item.content_type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-gray-800 text-sm">
                      {getTypeLabel(item.content_type, item.platform)}
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm line-clamp-2 mb-2">
                    {item.output.substring(0, 100)}...
                  </p>
                  <div className="flex items-center text-xs text-gray-400">
                    <Calendar className="w-3 h-3 mr-1" />
                    <span>{formatDate(item.created_at)}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HistoryPanel;
