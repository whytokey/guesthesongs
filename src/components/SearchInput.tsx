'use client';

import React, { useState, useEffect } from 'react';
import { Search } from 'lucide-react';

// Упрощенный тип для поиска
interface SearchResult {
  id: string;
  artist: string;
  title: string;
}

interface Props {
  onGuess: (song: SearchResult) => void;
  disabled: boolean;
}

export const SearchInput = ({ onGuess, disabled }: Props) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  // Debounce эффект (ждем пока пользователь допишет)
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.length > 1) {
        setIsSearching(true);
        try {
          const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
          const data = await res.json();
          setSuggestions(Array.isArray(data) ? data : []);
          setIsOpen(true);
        } catch (e) {
          console.error(e);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSuggestions([]);
        setIsOpen(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (song: SearchResult) => {
    onGuess(song);
    setQuery('');
    setSuggestions([]);
    setIsOpen(false);
  };

  if (disabled) return null;

  return (
    <div className="relative w-full max-w-md mx-auto z-50">
      <div className="relative group">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Найти трек..."
          className="w-full bg-[#2a2a2a] border border-[#3e3e3e] text-white p-4 pl-12 rounded-lg focus:outline-none focus:border-[#1db954] transition-all placeholder-gray-500"
        />
        <Search className={`absolute left-4 top-4 transition-colors ${isSearching ? 'text-[#1db954] animate-pulse' : 'text-gray-500'}`} size={20} />
      </div>

      {isOpen && suggestions.length > 0 && (
        <ul className="absolute bottom-full mb-2 w-full bg-[#181818] border border-[#3e3e3e] rounded-lg shadow-xl max-h-60 overflow-y-auto">
          {suggestions.map(song => (
            <li 
              key={song.id}
              onClick={() => handleSelect(song)}
              className="p-3 hover:bg-[#2a2a2a] cursor-pointer flex justify-between items-center border-b border-[#2a2a2a] last:border-0 transition-colors"
            >
              <div className="flex flex-col text-left">
                <span className="font-medium text-white truncate">{song.title}</span>
                <span className="text-xs text-gray-400">{song.artist}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};