
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Plus, 
  Mic, 
  Trash2, 
  CheckCircle2, 
  Circle, 
  ShoppingCart, 
  History, 
  X,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Share2
} from 'lucide-react';
import { GroceryItem, Category, CATEGORY_COLORS } from './types';
import { parseGroceryInput } from './services/geminiService';

const LOCAL_STORAGE_KEY = 'smart_cart_items';

const App: React.FC = () => {
  const [items, setItems] = useState<GroceryItem[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showBought, setShowBought] = useState(true);
  const [isRecording, setIsRecording] = useState(false);

  // Load items from local storage
  useEffect(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        setItems(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load items", e);
      }
    }
  }, []);

  // Save items to local storage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const activeItems = useMemo(() => items.filter(i => !i.checked), [items]);
  const boughtItems = useMemo(() => items.filter(i => i.checked), [items]);

  const groupedActiveItems = useMemo(() => {
    const groups: Record<Category, GroceryItem[]> = {} as any;
    activeItems.forEach(item => {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
    });
    return groups;
  }, [activeItems]);

  const handleAddItem = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputValue.trim()) return;

    setIsProcessing(true);
    try {
      const parsed = await parseGroceryInput(inputValue);
      const newItems: GroceryItem[] = parsed.items.map(item => ({
        id: Math.random().toString(36).substr(2, 9),
        name: item.name,
        quantity: item.quantity,
        category: item.category,
        checked: false,
        createdAt: Date.now()
      }));
      setItems(prev => [...newItems, ...prev]);
      setInputValue('');
    } catch (error) {
      // Fallback
      const newItem: GroceryItem = {
        id: Math.random().toString(36).substr(2, 9),
        name: inputValue,
        category: 'Other',
        checked: false,
        createdAt: Date.now()
      };
      setItems(prev => [newItem, ...prev]);
      setInputValue('');
    } finally {
      setIsProcessing(false);
    }
  };

  const toggleCheck = useCallback((id: string) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, checked: !item.checked } : item
    ));
  }, []);

  const deleteItem = useCallback((id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  }, []);

  const clearBought = () => {
    setItems(prev => prev.filter(item => !item.checked));
  };

  const startVoiceInput = () => {
    // Check if web speech API is available
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.onstart = () => setIsRecording(true);
    recognition.onend = () => setIsRecording(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInputValue(transcript);
    };
    recognition.start();
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-4 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-2 rounded-xl">
            <ShoppingCart className="text-white w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-gray-900">SmartCart</h1>
        </div>
        <div className="flex items-center gap-2">
           <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors">
            <Share2 size={22} />
          </button>
          <button 
            onClick={clearBought}
            className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors"
            title="Clear bought items"
          >
            <Trash2 size={22} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-2xl mx-auto w-full p-4 space-y-6">
        
        {/* Active Items Grouped by Category */}
        {Object.entries(groupedActiveItems).length === 0 && !isProcessing && (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <Sparkles size={48} className="mb-4 opacity-20" />
            <p className="text-lg">Your list is empty</p>
            <p className="text-sm">Try typing "Milk, eggs, and bread"</p>
          </div>
        )}

        <div className="space-y-6">
          {(Object.keys(groupedActiveItems) as Category[]).sort().map(category => (
            <div key={category} className="space-y-2">
              <h2 className={`text-xs font-bold uppercase tracking-widest px-1 py-1 rounded inline-block border ${CATEGORY_COLORS[category]}`}>
                {category}
              </h2>
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                {groupedActiveItems[category].map((item) => (
                  <ItemRow 
                    key={item.id} 
                    item={item} 
                    onToggle={() => toggleCheck(item.id)} 
                    onDelete={() => deleteItem(item.id)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Processing Indicator */}
        {isProcessing && (
          <div className="flex items-center justify-center p-4 bg-white rounded-2xl border border-blue-100 animate-pulse">
            <Sparkles className="text-blue-500 mr-2 animate-spin" size={18} />
            <span className="text-blue-600 font-medium">AI is organizing your list...</span>
          </div>
        )}

        {/* Bought Section */}
        {boughtItems.length > 0 && (
          <div className="pt-6 border-t border-gray-200">
            <button 
              onClick={() => setShowBought(!showBought)}
              className="flex items-center justify-between w-full text-gray-500 px-2 py-1 mb-2"
            >
              <div className="flex items-center gap-2">
                <History size={18} />
                <span className="font-semibold text-sm uppercase tracking-wider">Checked Items ({boughtItems.length})</span>
              </div>
              {showBought ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>
            
            {showBought && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden opacity-60">
                {boughtItems.map((item) => (
                  <ItemRow 
                    key={item.id} 
                    item={item} 
                    onToggle={() => toggleCheck(item.id)} 
                    onDelete={() => deleteItem(item.id)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Persistent Quick Add Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 safe-bottom shadow-2xl z-40">
        <form onSubmit={handleAddItem} className="max-w-2xl mx-auto flex gap-2 items-center">
          <div className="relative flex-1">
            <input 
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Add items... (e.g. 2L Milk, Bread)"
              className="w-full bg-gray-100 border-transparent focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-200 rounded-2xl py-3 px-4 pr-12 transition-all outline-none text-lg font-medium"
              disabled={isProcessing}
            />
            <button 
              type="button"
              onClick={startVoiceInput}
              className={`absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-xl transition-colors ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'text-gray-400 hover:bg-gray-200'}`}
            >
              <Mic size={20} />
            </button>
          </div>
          <button 
            type="submit"
            disabled={!inputValue.trim() || isProcessing}
            className="bg-blue-600 text-white p-3.5 rounded-2xl font-bold shadow-lg shadow-blue-200 active:scale-95 disabled:opacity-50 disabled:active:scale-100 transition-all flex items-center justify-center min-w-[56px]"
          >
            {isProcessing ? <Sparkles className="animate-spin" size={24} /> : <Plus size={24} />}
          </button>
        </form>
      </div>
    </div>
  );
};

interface ItemRowProps {
  item: GroceryItem;
  onToggle: () => void;
  onDelete: () => void;
}

const ItemRow: React.FC<ItemRowProps> = ({ item, onToggle, onDelete }) => {
  return (
    <div className={`flex items-center gap-3 p-4 border-b border-gray-50 last:border-0 active:bg-gray-50 transition-colors ${item.checked ? 'bg-gray-50/50' : ''}`}>
      <button 
        onClick={onToggle}
        className={`flex-shrink-0 transition-all ${item.checked ? 'text-green-500 scale-110' : 'text-gray-300'}`}
      >
        {item.checked ? <CheckCircle2 size={26} /> : <Circle size={26} />}
      </button>
      
      <div className="flex-1 min-w-0" onClick={onToggle}>
        <div className="flex items-baseline gap-2">
          <h3 className={`text-lg font-semibold truncate transition-all ${item.checked ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
            {item.name}
          </h3>
          {item.quantity && (
            <span className={`text-sm font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 ${item.checked ? 'opacity-50' : ''}`}>
              {item.quantity}
            </span>
          )}
        </div>
      </div>

      <button 
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className="p-2 text-gray-300 hover:text-red-500 transition-colors"
      >
        <X size={20} />
      </button>
    </div>
  );
};

export default App;
