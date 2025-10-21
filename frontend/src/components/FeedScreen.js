import React, { useState, useEffect } from 'react';
import { Search, Plus, FileText, Clock, Lightbulb, Folder, Trash2, ExternalLink, Menu } from 'lucide-react';
import { getUserScribbles, deleteScribble } from '../services/scribbles';

function FeedScreen({ userId, onNavigate }) {
  const [scribbles, setScribbles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = [
    { key: 'all', label: 'All', icon: Folder, color: 'bg-gray-100' },
    { key: 'tbr', label: 'To Read', icon: FileText, color: 'bg-blue-100' },
    { key: 'reminder', label: 'Reminders', icon: Clock, color: 'bg-yellow-100' },
    { key: 'idea', label: 'Ideas', icon: Lightbulb, color: 'bg-purple-100' },
    { key: 'custom', label: 'Custom', icon: Folder, color: 'bg-pink-100' }
  ];

  useEffect(() => {
    loadScribbles();
  }, []);

  const loadScribbles = async () => {
    try {
      setLoading(true);
      const data = await getUserScribbles(userId);
      setScribbles(data);
    } catch (error) {
      console.error('Error loading scribbles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this scribble?')) return;
    
    try {
      await deleteScribble(id);
      setScribbles(scribbles.filter(s => s.id !== id));
    } catch (error) {
      alert('Failed to delete scribble');
    }
  };

  const filteredScribbles = scribbles.filter(scribble => {
    const matchesCategory = selectedCategory === 'all' || scribble.category === selectedCategory;
    const matchesSearch = scribble.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const groupedScribbles = categories
    .filter(cat => cat.key !== 'all')
    .map(cat => ({
      ...cat,
      items: filteredScribbles.filter(s => s.category === cat.key)
    }))
    .filter(group => group.items.length > 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-10 border-b border-gray-200">
        <div className="max-w-6xl mx-auto p-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-800">scribly</h1>
            <div className="flex gap-2">
              <button
                onClick={() => onNavigate('input')}
                className="px-4 py-2 bg-yellow-400 text-gray-800 rounded-full font-semibold hover:bg-yellow-500 transition-all flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                New Scribble
              </button>
              <button
                onClick={() => onNavigate('settings')}
                className="p-2 hover:bg-gray-100 rounded-full transition-all"
              >
                <Menu className="w-6 h-6 text-gray-700" />
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative mb-4">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your scribbles..."
              className="w-full pl-12 pr-4 py-3 bg-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-yellow-400 transition-all"
            />
          </div>

          {/* Category Filters */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {categories.map(cat => {
              const Icon = cat.icon;
              const count = cat.key === 'all' 
                ? scribbles.length 
                : scribbles.filter(s => s.category === cat.key).length;
              
              return (
                <button
                  key={cat.key}
                  onClick={() => setSelectedCategory(cat.key)}
                  className={`px-4 py-2 rounded-full font-medium whitespace-nowrap transition-all flex items-center gap-2 ${
                    selectedCategory === cat.key
                      ? 'bg-yellow-400 text-gray-800 shadow-md'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {cat.label}
                  <span className="bg-white px-2 py-0.5 rounded-full text-xs">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto p-4">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-yellow-400"></div>
          </div>
        ) : filteredScribbles.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">📝</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              {searchQuery ? 'No matches found' : 'No scribbles yet'}
            </h3>
            <p className="text-gray-500 mb-6">
              {searchQuery 
                ? 'Try a different search term' 
                : 'Start capturing your thoughts!'}
            </p>
            <button
              onClick={() => onNavigate('input')}
              className="px-6 py-3 bg-yellow-400 text-gray-800 rounded-full font-semibold hover:bg-yellow-500 transition-all"
            >
              Create First Scribble
            </button>
          </div>
        ) : selectedCategory === 'all' ? (
          // Grouped view for "All"
          <div className="space-y-6">
            {groupedScribbles.map(group => {
              const Icon = group.icon;
              return (
                <div key={group.key} className="bg-white rounded-3xl shadow-md p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Icon className="w-6 h-6 text-gray-700" />
                    <h2 className="text-xl font-bold text-gray-800">{group.label}</h2>
                    <span className="bg-gray-100 px-3 py-1 rounded-full text-sm font-semibold text-gray-700">
                      {group.items.length}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {group.items.map(item => (
                      <ScribbleCard 
                        key={item.id} 
                        scribble={item} 
                        onDelete={handleDelete}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          // Single category view
          <div className="space-y-3">
            {filteredScribbles.map(item => (
              <ScribbleCard 
                key={item.id} 
                scribble={item} 
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Scribble Card Component
function ScribbleCard({ scribble, onDelete }) {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-all border border-gray-100">
      <p className="text-gray-800 mb-3 leading-relaxed">{scribble.content}</p>
      
      {/* URLs if present */}
      {scribble.detected_urls && scribble.detected_urls.length > 0 && (
        <div className="mb-3 space-y-2">
          {scribble.detected_urls.map((url, idx) => (
            <a
              key={idx}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-blue-600 hover:text-blue-800 text-sm"
            >
              <ExternalLink className="w-4 h-4" />
              <span className="truncate">{url}</span>
            </a>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-500">{formatDate(scribble.created_at)}</span>
        <button
          onClick={() => onDelete(scribble.id)}
          className="text-red-400 hover:text-red-600 transition-all p-2 hover:bg-red-50 rounded-lg"
          title="Delete scribble"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export default FeedScreen;