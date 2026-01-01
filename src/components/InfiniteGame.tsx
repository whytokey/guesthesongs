'use client';

import { useState } from 'react';
import GameBoard from './GameBoard';
import { ArrowLeft, Play, Search, Radio } from 'lucide-react';
import classNames from 'classnames';

export type Song = {
  id: string;
  artist: string;
  title: string;
  coverUrl: string;
  audioUrl: string;
  link?: string;
  playlistName?: string; // Мы добавили это поле в API
};

// ТЕПЕРЬ МЫ ИСПОЛЬЗУЕМ "query" ВМЕСТО "id"
// Ты можешь писать сюда что угодно: "90s", "Workout", "Sad", "Anime"
// const GENRES = [
//   { query: 'Global Hits', name: 'Мировые Хиты', color: 'from-violet-600 to-indigo-600', icon: '🌍' },
//   { query: 'Russia Top', name: 'Топ России', color: 'from-red-600 to-orange-600', icon: '🇷🇺' },
//   { query: 'Pop', name: 'Поп-музыка', color: 'from-pink-500 to-rose-500', icon: '🎤' },
//   { query: 'Hip Hop', name: 'Хип-хоп', color: 'from-emerald-600 to-teal-800', icon: '🎧' },
//   { query: 'Rock', name: 'Рок', color: 'from-slate-700 to-black', icon: '🎸' },
//   { query: 'K-Pop', name: 'K-Pop', color: 'from-fuchsia-500 to-purple-600', icon: '🫰' },
//   { query: 'Phonk', name: 'Phonk', color: 'from-purple-900 to-black', icon: '🏎️' },
//   { query: '90s Hits', name: 'Хиты 90-х', color: 'from-blue-500 to-cyan-500', icon: '💾' },
// ];

const GENRES = [
  { query: 'Global Hits', name: 'Мировые Хиты', background: 'linear-gradient(135deg, #6366f1, #a855f7)', icon: '🌍' },
  { query: 'Russia Top', name: 'Топ России', background: 'linear-gradient(135deg, #ef4444, #f97316)', icon: '🇷🇺' },
  { query: 'Pop', name: 'Поп-музыка', background: 'linear-gradient(135deg, #ec4899, #be185d)', icon: '🎤' },
  { query: 'Hip Hop', name: 'Хип-хоп', background: 'linear-gradient(135deg, #10b981, #0f766e)', icon: '🎧' },
  { query: 'Rock', name: 'Рок', background: 'linear-gradient(135deg, #334155, #0f172a)', icon: '🎸' },
  { query: 'K-Pop', name: 'K-Pop', background: 'linear-gradient(135deg, #d946ef, #7e22ce)', icon: '🫰' },
  { query: 'Phonk', name: 'Phonk', background: 'linear-gradient(135deg, #581c87, #1e1b4b)', icon: '🏎️' },
  { query: '90s Hits', name: 'Хиты 90-х', background: 'linear-gradient(135deg, #0ea5e9, #2563eb)', icon: '💾' },
];

export default function InfiniteGame() {
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Храним текущий режим (Query или ID)
  const [currentGenre, setCurrentGenre] = useState<{ name: string, query: string } | null>(null);
  const [customInput, setCustomInput] = useState('');

  // Запуск по Жанру (Текст)
  const startGameByGenre = async (genre: { name: string, query: string }) => {
    setIsLoading(true);
    setError(null);
    setCurrentSong(null);
    setCurrentGenre(genre);

    try {
      // Отправляем ?query=Rock
      const res = await fetch(`/api/next-track?query=${encodeURIComponent(genre.query)}`);
      if (!res.ok) throw new Error('Не удалось найти плейлисты');

      await processResponse(res);
    } catch (err: any) {
      handleError(err);
    }
  };

  // Запуск по ID или Ссылке (Кастомный ввод)
  const startGameByLink = async (input: string) => {
    setIsLoading(true);
    setError(null);
    setCurrentSong(null);
    setCurrentGenre({ name: 'Свой выбор', query: input });

    try {
      // Отправляем ?playlist=12345
      const res = await fetch(`/api/next-track?playlist=${encodeURIComponent(input)}`);
      if (!res.ok) throw new Error('Неверная ссылка или ID');

      await processResponse(res);
    } catch (err: any) {
      handleError(err);
    }
  };

  // Общая логика обработки ответа
  const processResponse = async (res: Response) => {
    const song: Song = await res.json();
    const audioTest = new Audio(song.audioUrl);
    await new Promise((resolve, reject) => {
      audioTest.onloadedmetadata = resolve;
      audioTest.onerror = () => reject('Битый аудио файл');
      setTimeout(() => reject('Таймаут'), 8000);
    });
    setCurrentSong(song);
    setIsLoading(false);
  };

  const handleError = (err: any) => {
    console.error(err);
    setError('Ничего не найдено. Попробуйте еще раз.');
    setIsLoading(false);
    // Не сбрасываем жанр сразу, чтобы юзер мог нажать "Retry"
  };

  const handleNextTrack = () => {
    if (currentGenre) {
      // Если это был кастомный ввод (ссылка), перезапускаем его
      if (currentGenre.name === 'Свой выбор') {
        startGameByLink(currentGenre.query);
      } else {
        // Если это был жанр
        startGameByGenre(currentGenre);
      }
    }
  };

  const handleBackToMenu = () => {
    setCurrentSong(null);
    setCurrentGenre(null);
    setError(null);
  };

  // --- UI ---

  if (isLoading) {
    return (
      <div className="h-96 flex flex-col items-center justify-center text-gray-500 animate-pulse">
        <div className="w-12 h-12 border-4 border-[#1db954] border-t-transparent rounded-full animate-spin mb-6" />
        <p className="font-mono text-sm tracking-widest uppercase">
          {currentGenre ? `Ищем лучшие треки: ${currentGenre.name}...` : 'Загрузка...'}
        </p>
      </div>
    );
  }

  if (currentSong) {
    return (
      <div className="w-full max-w-xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={handleBackToMenu}
            className="flex items-center text-xs text-gray-400 hover:text-white transition-colors uppercase tracking-widest font-bold"
          >
            <ArrowLeft size={14} className="mr-2" /> Меню
          </button>

          {/* Показываем откуда играет трек (название плейлиста) */}
          <div className="text-[10px] text-gray-600 border border-gray-800 px-2 py-1 rounded-full max-w-[200px] truncate">
            {currentSong.playlistName || currentGenre?.name}
          </div>
        </div>

        <GameBoard targetSong={currentSong} onNextGame={handleNextTrack} />
      </div>
    );
  }

  // return (
  //   <div className="w-full max-w-4xl mx-auto flex flex-col gap-8 animate-in fade-in duration-500">

  //     <div className="text-center space-y-2 mb-4">
  //       <h2 className="text-3xl font-black text-white tracking-tight">ВЫБЕРИ ВОЛНУ</h2>
  //       <p className="text-gray-500 text-sm">Случайные плейлисты по жанрам</p>
  //     </div>

  //     {error && (
  //       <div className="bg-red-500/10 border border-red-500/50 text-red-200 p-4 rounded-lg text-center text-sm mb-4">
  //         {error}
  //       </div>
  //     )}

  //     {/* Сетка жанров */}
  //     <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
  //       {GENRES.map((genre) => (
  //         <button
  //           key={genre.query}
  //           onClick={() => startGameByGenre(genre)}
  //           className={classNames(
  //             "relative h-32 rounded-2xl overflow-hidden group hover:scale-[1.03] active:scale-95 transition-all shadow-xl text-left p-4 flex flex-col justify-between",
  //             `bg-gradient-to-br ${genre.color}`
  //           )}
  //         >
  //           <span className="absolute -bottom-2 -right-2 text-6xl opacity-20 group-hover:opacity-40 group-hover:scale-110 transition-all rotate-12 select-none grayscale group-hover:grayscale-0">
  //               {genre.icon}
  //           </span>
  //           <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors" />

  //           <div className="z-10 relative">
  //               <span className="font-bold text-white text-lg leading-tight drop-shadow-md block">{genre.name}</span>
  //           </div>

  //           <div className="z-10 relative self-start">
  //              <div className="bg-black/20 backdrop-blur-sm p-1.5 rounded-full group-hover:bg-white group-hover:text-black transition-colors text-white">
  //                <Search size={14} />
  //              </div>
  //           </div>
  //         </button>
  //       ))}
  //     </div>

  //     <div className="flex items-center gap-4 py-4 mt-4">
  //       <div className="h-px bg-[#2a2a2a] flex-1" />
  //       <span className="text-[10px] text-gray-600 font-mono uppercase tracking-widest">Или вставь ID</span>
  //       <div className="h-px bg-[#2a2a2a] flex-1" />
  //     </div>

  //     <div className="flex gap-2 p-2 bg-[#181818] rounded-2xl border border-[#2a2a2a] focus-within:border-[#1db954] transition-colors max-w-xl mx-auto w-full shadow-lg">
  //       <div className="pl-3 flex items-center text-gray-500">
  //           <Radio size={18} />
  //       </div>
  //       <input 
  //         type="text" 
  //         placeholder="Deezer ID или ссылка..."
  //         value={customInput}
  //         onChange={(e) => setCustomInput(e.target.value)}
  //         onKeyDown={(e) => e.key === 'Enter' && customInput && startGameByLink(customInput)}
  //         className="flex-1 bg-transparent text-white text-sm px-2 focus:outline-none placeholder-gray-600 h-10"
  //       />
  //       <button 
  //         onClick={() => customInput && startGameByLink(customInput)}
  //         disabled={!customInput}
  //         className="bg-[#2a2a2a] hover:bg-[#1db954] hover:text-black disabled:opacity-50 text-white px-4 rounded-xl transition-all font-bold text-xs uppercase tracking-wider"
  //       >
  //         Play
  //       </button>
  //     </div>

  //   </div>
  // );

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-10 animate-in fade-in duration-700 pb-20">
      <div className="text-center space-y-3 mt-4">
        <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter drop-shadow-2xl">
          ВЫБЕРИ <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#1db954] to-emerald-300">ВОЛНУ</span>
        </h2>
        <p className="text-gray-400 text-sm font-medium">Проверь свою музыкальную интуицию</p>
      </div>

      {error && (
        <div className="mx-auto w-full max-w-md bg-red-500/10 border border-red-500/20 text-red-200 p-4 rounded-2xl text-center text-sm shadow-lg backdrop-blur-md">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 px-4">
        {GENRES.map((genre) => (
          <button
            key={genre.query}
            onClick={() => startGameByGenre(genre)}
            style={{ background: genre.background }}
            className="group relative h-48 w-full overflow-hidden rounded-3xl p-6 text-left shadow-2xl transition-all hover:scale-[1.03] active:scale-95 ring-1 ring-white/10"
          >
            <div className="pointer-events-none absolute -bottom-6 -right-6 z-0 rotate-12 opacity-25 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6">
              <span className="text-9xl grayscale saturate-0 contrast-125 group-hover:grayscale-0">{genre.icon}</span>
            </div>
            <div className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-t from-black/60 to-transparent opacity-60" />
            <div className="pointer-events-none absolute inset-0 z-0 bg-white/0 transition-colors group-hover:bg-white/10" />

            <div className="relative z-10 flex h-full flex-col justify-between">
              <span className="text-2xl font-black leading-none text-white drop-shadow-lg tracking-tight">
                {genre.name}
              </span>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/80 group-hover:text-white">
                <div className="rounded-full bg-white/20 p-3 backdrop-blur-md transition-colors group-hover:bg-white group-hover:text-black group-hover:shadow-lg shadow-black/50">
                  <Play size={20} fill="currentColor" />
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-4 px-8 opacity-50">
        <div className="h-px bg-gradient-to-r from-transparent via-gray-500 to-transparent flex-1" />
        <span className="text-[10px] text-gray-400 font-mono uppercase tracking-widest">Кастомный режим</span>
        <div className="h-px bg-gradient-to-r from-transparent via-gray-500 to-transparent flex-1" />
      </div>

      <div className="mx-auto w-full max-w-lg px-4">
        <div className="group flex gap-2 p-2 bg-[#181818] rounded-2xl border border-white/10 focus-within:border-[#1db954] focus-within:ring-1 focus-within:ring-[#1db954] transition-all shadow-xl hover:shadow-2xl">
          <div className="pl-3 flex items-center text-gray-500 group-focus-within:text-[#1db954] transition-colors">
            <Radio size={20} />
          </div>
          <input
            type="text"
            placeholder="Deezer ID или ссылка..."
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && customInput && startGameByLink(customInput)}
            className="flex-1 bg-transparent text-white text-sm px-2 focus:outline-none placeholder-gray-600 h-12"
          />
          <button
            onClick={() => customInput && startGameByLink(customInput)}
            disabled={!customInput}
            className="bg-[#2a2a2a] hover:bg-[#1db954] hover:text-black disabled:opacity-50 text-white px-6 rounded-xl transition-all font-bold text-xs uppercase tracking-wider shadow-lg"
          >
            Play
          </button>
        </div>
      </div>
    </div>
  );
}

