// 'use client';

// import { useState, useRef, useEffect } from 'react';
// import { Play, Pause, FastForward } from 'lucide-react';
// import classNames from 'classnames';
// import { SearchInput } from './SearchInput';
// import { Song } from './InfiniteGame';

// // Время открытия на каждом шаге (в секундах)
// // Важно: последний шаг - 30 секунд (максимум для превью)
// const UNLOCK_TIMES = [1, 2, 4, 7, 11, 30]; 
// const MAX_ATTEMPTS = 5;
// const TOTAL_DURATION = 30; // Общая длительность превью Deezer

// interface Props {
//   targetSong: Song;
//   onNextGame: () => void;
// }

// export default function GameBoard({ targetSong, onNextGame }: Props) {
//   const [attempt, setAttempt] = useState(0);
//   const [isPlaying, setIsPlaying] = useState(false);
//   const [gameStatus, setGameStatus] = useState<'playing' | 'won' | 'lost'>('playing');
//   const [guesses, setGuesses] = useState<{title: string, artist: string, skipped: boolean, isCorrect: boolean}[]>([]);
  
//   // Добавляем состояние для текущего времени воспроизведения
//   const [currentTime, setCurrentTime] = useState(0);
  
//   const audioRef = useRef<HTMLAudioElement | null>(null);
//   const timeoutRef = useRef<NodeJS.Timeout | null>(null);

//   // Сброс при смене песни
//   useEffect(() => {
//     setAttempt(0);
//     setGameStatus('playing');
//     setGuesses([]);
//     setIsPlaying(false);
//     setCurrentTime(0);
//     if (audioRef.current) {
//       audioRef.current.pause();
//       audioRef.current.currentTime = 0;
//     }
//   }, [targetSong]);

//   // Обновляем прогресс бар при воспроизведении
//   const handleTimeUpdate = () => {
//     if (audioRef.current) {
//       setCurrentTime(audioRef.current.currentTime);
//     }
//   };

//   const togglePlay = () => {
//     if (!audioRef.current) return;

//     if (isPlaying) {
//       audioRef.current.pause();
//       setIsPlaying(false);
//       if (timeoutRef.current) clearTimeout(timeoutRef.current);
//     } else {
//       // Если проигрывание закончилось, начинаем сначала
//       if (currentTime >= UNLOCK_TIMES[attempt]) {
//           audioRef.current.currentTime = 0;
//       }
      
//       audioRef.current.play();
//       setIsPlaying(true);

//       // Если играем (не победили), ставим таймер на паузу
//       if (gameStatus === 'playing') {
//         const duration = UNLOCK_TIMES[attempt];
        
//         // Рассчитываем, сколько осталось играть (если нажали паузу и снова плей)
//         const remainingTime = (duration - audioRef.current.currentTime) * 1000;

//         timeoutRef.current = setTimeout(() => {
//           if (audioRef.current) {
//             audioRef.current.pause();
//             setIsPlaying(false);
//             // Возвращаем в начало, чтобы было удобно слушать снова
//             audioRef.current.currentTime = 0;
//             setCurrentTime(0); 
//           }
//         }, Math.max(0, remainingTime));
//       }
//     }
//   };

//   const handleGuess = (guess: {id: string, artist: string, title: string}) => {
//     const isCorrect = guess.id === targetSong.id;
    
//     setGuesses([...guesses, {
//       title: guess.title,
//       artist: guess.artist,
//       skipped: false,
//       isCorrect
//     }]);

//     if (isCorrect) {
//       setGameStatus('won');
//       // При победе можно сразу очистить таймеры, чтобы слушать до конца
//       if (timeoutRef.current) clearTimeout(timeoutRef.current);
//     } else {
//       const nextAttempt = attempt + 1;
//       if (nextAttempt >= MAX_ATTEMPTS) {
//         setGameStatus('lost');
//       }
//       setAttempt(nextAttempt);
//     }
//   };

//   const handleSkip = () => {
//     const nextAttempt = attempt + 1;
//     setGuesses([...guesses, { title: '', artist: '', skipped: true, isCorrect: false }]);
    
//     if (nextAttempt >= MAX_ATTEMPTS) {
//       setGameStatus('lost');
//     }
//     setAttempt(nextAttempt);
//   };

//   // Вычисляем процент заполнения для слайдера (0-100%)
//   const progressPercent = (currentTime / TOTAL_DURATION) * 100;

//   return (
//     <div className="w-full flex flex-col items-center">
//       {/* Аудио элемент с привязкой onTimeUpdate */}
//       <audio 
//         ref={audioRef} 
//         src={targetSong.audioUrl} 
//         preload="auto" 
//         onTimeUpdate={handleTimeUpdate}
//         onEnded={() => setIsPlaying(false)}
//       />

//       {/* Сетка попыток (Список прошлых ответов) */}
//       <div className="w-full space-y-2 mb-6">
//         {Array.from({ length: MAX_ATTEMPTS }).map((_, i) => {
//           const guess = guesses[i];
//           const isCurrent = i === attempt && gameStatus === 'playing';
          
//           return (
//             <div key={i} className={classNames(
//               "w-full h-10 border rounded flex items-center px-3 text-sm transition-all overflow-hidden whitespace-nowrap",
//               {
//                 "border-[#3e3e3e] bg-transparent text-gray-600": !guess && !isCurrent,
//                 "border-gray-500 bg-[#2a2a2a]": isCurrent,
//                 "border-red-500/50 bg-red-500/10 text-gray-300": guess && !guess.isCorrect && !guess.skipped,
//                 "border-[#1db954]/50 bg-[#1db954]/10 text-white": guess && guess.isCorrect,
//                 "border-gray-600 bg-gray-800 text-gray-500": guess && guess.skipped,
//               }
//             )}>
//                {guess?.skipped 
//                   ? <span className="font-bold tracking-widest text-xs">ПРОПУСК</span> 
//                   : guess 
//                     ? <span className="truncate">{guess.artist} - {guess.title}</span> 
//                     : ""}
//             </div>
//           )
//         })}
//       </div>

//       {/* === СЛАЙДЕР И ПРОГРЕСС БАР === */}
//       <div className="w-full mb-8 select-none relative group cursor-pointer" onClick={(e) => {
//           // Позволяем кликать для перемотки только если игра окончена (победа/поражение)
//           if (gameStatus !== 'playing' && audioRef.current) {
//              const rect = e.currentTarget.getBoundingClientRect();
//              const x = e.clientX - rect.left;
//              const percent = x / rect.width;
//              audioRef.current.currentTime = percent * TOTAL_DURATION;
//           }
//       }}>
//         {/* Контейнер бара */}
//         <div className="w-full h-6 bg-[#121213] relative flex border-b border-[#3e3e3e]">
            
//             {/* 1. Слой сегментов (фоновая разметка) */}
//             {UNLOCK_TIMES.slice(0, MAX_ATTEMPTS).map((time, index) => {
//               // Ширина сегмента в процентах от 30 секунд
//               const prevTime = index === 0 ? 0 : UNLOCK_TIMES[index-1];
//               const widthPercent = ((time - prevTime) / TOTAL_DURATION) * 100;
//               const isActive = index <= attempt || gameStatus !== 'playing';

//               return (
//                 <div 
//                   key={index} 
//                   style={{ width: `${widthPercent}%` }}
//                   className={classNames(
//                     "h-full border-r border-[#121213] transition-colors duration-300",
//                     isActive ? "bg-[#2a2a2a]" : "bg-[#181818] opacity-50"
//                   )}
//                 />
//               )
//             })}

//             {/* 2. Слой заполнения прогресса (Зеленая полоса) */}
//             <div 
//                 className="absolute top-0 left-0 h-full bg-[#1db954] transition-all duration-100 ease-linear opacity-80 pointer-events-none"
//                 style={{ width: `${progressPercent}%` }}
//             />

//             {/* 3. Ползунок (Бегунок/Thumb) */}
//             <div 
//                 className="absolute top-0 h-full w-1 bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)] transition-all duration-100 ease-linear pointer-events-none z-10"
//                 style={{ left: `${progressPercent}%` }}
//             >
//                 {/* Пузырек с временем сверху */}
//                 <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 text-[10px] bg-white text-black px-1 rounded font-mono font-bold opacity-0 group-hover:opacity-100 transition-opacity">
//                     {currentTime.toFixed(1)}s
//                 </div>
//             </div>
//         </div>
        
//         {/* Тайминги снизу */}
//         <div className="flex justify-between text-[10px] text-gray-500 font-mono mt-1">
//             <span>0:00</span>
//             <span>{UNLOCK_TIMES[attempt]}s</span>
//             <span>0:30</span>
//         </div>
//       </div>


//       {/* Кнопка Play */}
//       <div className="mb-8">
//         <button 
//           onClick={togglePlay}
//           className="w-20 h-20 rounded-full bg-white hover:scale-105 active:scale-95 transition-all flex items-center justify-center shadow-[0_0_30px_rgba(255,255,255,0.15)] hover:shadow-[0_0_40px_rgba(29,185,84,0.4)]"
//         >
//           {isPlaying ? (
//             <Pause className="fill-black text-black ml-0.5" size={32} /> 
//           ) : (
//             <Play className="fill-black text-black ml-1.5" size={32} />
//           )}
//         </button>
//       </div>

//       {/* Управление */}
//       {gameStatus === 'playing' ? (
//         <div className="w-full space-y-4 animate-in fade-in">
//             <SearchInput onGuess={handleGuess} disabled={isPlaying} />
            
//             <div className="flex justify-between items-center px-1">
//                <span className="text-xs text-gray-500 font-mono">
//                   ПОПЫТКА {attempt + 1} / {MAX_ATTEMPTS}
//                </span>
//                <button 
//                 onClick={handleSkip}
//                 className="text-xs font-bold text-gray-400 hover:text-white uppercase tracking-widest transition-colors flex items-center gap-1"
//                >
//                 {attempt < MAX_ATTEMPTS - 1 ? (
//                    <>Пропустить (+{UNLOCK_TIMES[attempt+1] - UNLOCK_TIMES[attempt]}с) <FastForward size={12} /></>
//                 ) : 'Сдаться'}
//                </button>
//             </div>
//         </div>
//       ) : (
//         /* Результат */
//         <div className="flex flex-col items-center text-center animate-in zoom-in-95 duration-300 w-full">
//            <img 
//              src={targetSong.coverUrl} 
//              alt="Cover" 
//              className="w-48 h-48 rounded-lg shadow-2xl mb-6 border-2 border-[#2a2a2a]" 
//            />
           
//            <h2 className="text-3xl font-black mb-2 uppercase tracking-tight">
//              {gameStatus === 'won' ? (
//                <span className="text-[#1db954]">Победа!</span>
//              ) : (
//                <span className="text-red-500">Не угадал</span>
//              )}
//            </h2>
           
//            <div className="mb-8">
//              <p className="text-xl font-bold text-white">{targetSong.title}</p>
//              <p className="text-gray-400">{targetSong.artist}</p>
//            </div>

//            <button 
//              onClick={onNextGame}
//              className="w-full py-4 bg-[#1db954] hover:bg-[#1ed760] text-black font-black uppercase tracking-widest rounded-full transition-all hover:scale-105 shadow-lg"
//            >
//              Следующий трек
//            </button>
           
//            {targetSong.link && (
//              <a href={targetSong.link} target="_blank" className="mt-4 text-xs text-gray-500 hover:text-white underline">
//                Слушать на Deezer
//              </a>
//            )}
//         </div>
//       )}
//     </div>
//   );
// }












// 'use client';

// import { useState, useRef, useEffect } from 'react';
// import { Play, Pause, FastForward } from 'lucide-react';
// import classNames from 'classnames';
// import { SearchInput } from './SearchInput';
// import { Song } from './InfiniteGame';

// const UNLOCK_TIMES = [1, 2, 4, 7, 11, 30]; 
// const MAX_ATTEMPTS = 5;
// const TOTAL_DURATION = 30;

// interface Props {
//   targetSong: Song;
//   onNextGame: () => void;
//   volume: number; // Принимаем громкость из родителя
// }

// export default function GameBoard({ targetSong, onNextGame, volume }: Props) {
//   const [attempt, setAttempt] = useState(0);
//   const [isPlaying, setIsPlaying] = useState(false);
//   const [gameStatus, setGameStatus] = useState<'playing' | 'won' | 'lost'>('playing');
//   const [guesses, setGuesses] = useState<{title: string, artist: string, skipped: boolean, isCorrect: boolean}[]>([]);
//   const [currentTime, setCurrentTime] = useState(0);
  
//   const audioRef = useRef<HTMLAudioElement | null>(null);
//   const timeoutRef = useRef<NodeJS.Timeout | null>(null);

//   // Сброс при смене песни
//   useEffect(() => {
//     setAttempt(0);
//     setGameStatus('playing');
//     setGuesses([]);
//     setIsPlaying(false);
//     setCurrentTime(0);
//     if (audioRef.current) {
//       audioRef.current.pause();
//       audioRef.current.currentTime = 0;
//       audioRef.current.volume = volume; // Применяем громкость сразу
//     }
//   }, [targetSong]);

//   // Эффект обновления громкости (когда двигаешь ползунок в шапке)
//   useEffect(() => {
//     if (audioRef.current) {
//       audioRef.current.volume = volume;
//     }
//   }, [volume]);

//   const handleTimeUpdate = () => {
//     if (audioRef.current) {
//       setCurrentTime(audioRef.current.currentTime);
//     }
//   };

//   const togglePlay = () => {
//     if (!audioRef.current) return;

//     if (isPlaying) {
//       audioRef.current.pause();
//       setIsPlaying(false);
//       if (timeoutRef.current) clearTimeout(timeoutRef.current);
//     } else {
//       if (currentTime >= UNLOCK_TIMES[attempt]) {
//           audioRef.current.currentTime = 0;
//       }
      
//       audioRef.current.play();
//       setIsPlaying(true);

//       if (gameStatus === 'playing') {
//         const duration = UNLOCK_TIMES[attempt];
//         const remainingTime = (duration - audioRef.current.currentTime) * 1000;

//         timeoutRef.current = setTimeout(() => {
//           if (audioRef.current) {
//             audioRef.current.pause();
//             setIsPlaying(false);
//             audioRef.current.currentTime = 0;
//             setCurrentTime(0); 
//           }
//         }, Math.max(0, remainingTime));
//       }
//     }
//   };

//   const handleGuess = (guess: {id: string, artist: string, title: string}) => {
//     const isCorrect = guess.id === targetSong.id;
//     setGuesses([...guesses, { title: guess.title, artist: guess.artist, skipped: false, isCorrect }]);

//     if (isCorrect) {
//       setGameStatus('won');
//       if (timeoutRef.current) clearTimeout(timeoutRef.current);
//     } else {
//       const nextAttempt = attempt + 1;
//       if (nextAttempt >= MAX_ATTEMPTS) {
//         setGameStatus('lost');
//       }
//       setAttempt(nextAttempt);
//     }
//   };

//   const handleSkip = () => {
//     const nextAttempt = attempt + 1;
//     setGuesses([...guesses, { title: '', artist: '', skipped: true, isCorrect: false }]);
//     if (nextAttempt >= MAX_ATTEMPTS) setGameStatus('lost');
//     setAttempt(nextAttempt);
//   };

//   const progressPercent = (currentTime / TOTAL_DURATION) * 100;

//   return (
//     <div className="w-full flex flex-col items-center">
//       <audio 
//         ref={audioRef} 
//         src={targetSong.audioUrl} 
//         preload="auto" 
//         onTimeUpdate={handleTimeUpdate}
//         onEnded={() => setIsPlaying(false)}
//       />

//       <div className="w-full space-y-2 mb-6">
//         {Array.from({ length: MAX_ATTEMPTS }).map((_, i) => {
//           const guess = guesses[i];
//           const isCurrent = i === attempt && gameStatus === 'playing';
          
//           return (
//             <div key={i} className={classNames(
//               "w-full h-10 border rounded flex items-center px-3 text-sm transition-all overflow-hidden whitespace-nowrap",
//               {
//                 "border-[#3e3e3e] bg-transparent text-gray-600": !guess && !isCurrent,
//                 "border-gray-500 bg-[#2a2a2a]": isCurrent,
//                 "border-red-500/50 bg-red-500/10 text-gray-300": guess && !guess.isCorrect && !guess.skipped,
//                 "border-[#1db954]/50 bg-[#1db954]/10 text-white": guess && guess.isCorrect,
//                 "border-gray-600 bg-gray-800 text-gray-500": guess && guess.skipped,
//               }
//             )}>
//                {guess?.skipped ? <span className="font-bold tracking-widest text-xs">ПРОПУСК</span> : guess ? <span className="truncate">{guess.artist} - {guess.title}</span> : ""}
//             </div>
//           )
//         })}
//       </div>

//       {/* Progress Bar */}
//       <div className="w-full mb-8 select-none relative group cursor-pointer" onClick={(e) => {
//           if (gameStatus !== 'playing' && audioRef.current) {
//              const rect = e.currentTarget.getBoundingClientRect();
//              audioRef.current.currentTime = ((e.clientX - rect.left) / rect.width) * TOTAL_DURATION;
//           }
//       }}>
//         <div className="w-full h-6 bg-[#121213] relative flex border-b border-[#3e3e3e]">
//             {UNLOCK_TIMES.slice(0, MAX_ATTEMPTS).map((time, index) => {
//               const prevTime = index === 0 ? 0 : UNLOCK_TIMES[index-1];
//               const widthPercent = ((time - prevTime) / TOTAL_DURATION) * 100;
//               const isActive = index <= attempt || gameStatus !== 'playing';

//               return (
//                 <div key={index} style={{ width: `${widthPercent}%` }}
//                   className={classNames("h-full border-r border-[#121213] transition-colors duration-300", isActive ? "bg-[#2a2a2a]" : "bg-[#181818] opacity-50")}
//                 />
//               )
//             })}
//             <div className="absolute top-0 left-0 h-full bg-[#1db954] transition-all duration-100 ease-linear opacity-80 pointer-events-none" style={{ width: `${progressPercent}%` }} />
//             <div className="absolute top-0 h-full w-1 bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)] transition-all duration-100 ease-linear pointer-events-none z-10" style={{ left: `${progressPercent}%` }} />
//         </div>
//         <div className="flex justify-between text-[10px] text-gray-500 font-mono mt-1"><span>0:00</span><span>{UNLOCK_TIMES[attempt]}s</span><span>0:30</span></div>
//       </div>

//       {/* КНОПКА PLAY (Громкость убрали отсюда) */}
//       <div className="mb-8 flex justify-center">
//         <button onClick={togglePlay} className="w-20 h-20 rounded-full bg-white hover:scale-105 active:scale-95 transition-all flex items-center justify-center shadow-[0_0_30px_rgba(255,255,255,0.15)]">
//           {isPlaying ? <Pause className="fill-black text-black ml-0.5" size={32} /> : <Play className="fill-black text-black ml-1.5" size={32} />}
//         </button>
//       </div>

//       {/* Игровой интерфейс или результат */}
//       {gameStatus === 'playing' ? (
//         <div className="w-full space-y-4 animate-in fade-in">
//             <SearchInput onGuess={handleGuess} disabled={isPlaying} />
//             <div className="flex justify-between items-center px-1">
//                <span className="text-xs text-gray-500 font-mono">ПОПЫТКА {attempt + 1} / {MAX_ATTEMPTS}</span>
//                <button onClick={handleSkip} className="text-xs font-bold text-gray-400 hover:text-white uppercase tracking-widest transition-colors flex items-center gap-1">
//                 {attempt < MAX_ATTEMPTS - 1 ? <>Пропустить (+{UNLOCK_TIMES[attempt+1] - UNLOCK_TIMES[attempt]}с) <FastForward size={12} /></> : 'Сдаться'}
//                </button>
//             </div>
//         </div>
//       ) : (
//         <div className="flex flex-col items-center text-center animate-in zoom-in-95 duration-300 w-full">
//            <img src={targetSong.coverUrl} alt="Cover" className="w-48 h-48 rounded-lg shadow-2xl mb-6 border-2 border-[#2a2a2a]" />
//            <h2 className="text-3xl font-black mb-2 uppercase tracking-tight">{gameStatus === 'won' ? <span className="text-[#1db954]">Победа!</span> : <span className="text-red-500">Не угадал</span>}</h2>
//            <div className="mb-8"><p className="text-xl font-bold text-white">{targetSong.title}</p><p className="text-gray-400">{targetSong.artist}</p></div>
//            <button onClick={onNextGame} className="w-full py-4 bg-[#1db954] hover:bg-[#1ed760] text-black font-black uppercase tracking-widest rounded-full transition-all hover:scale-105 shadow-lg">Следующий трек</button>
//         </div>
//       )}
//     </div>
//   );
// }










'use client';

import { useState, useRef, useEffect } from 'react';
import { Play, Pause, FastForward, Volume2, Volume1, VolumeX } from 'lucide-react';
import classNames from 'classnames';
import { SearchInput } from './SearchInput';
import { Song } from './InfiniteGame';

const UNLOCK_TIMES = [1, 2, 4, 7, 11, 30]; 
const MAX_ATTEMPTS = 5;
const TOTAL_DURATION = 30;

interface Props {
  targetSong: Song;
  onNextGame: () => void;
  // volume prop убрали, так как теперь он локальный
}

export default function GameBoard({ targetSong, onNextGame }: Props) {
  const [attempt, setAttempt] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameStatus, setGameStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [guesses, setGuesses] = useState<{title: string, artist: string, skipped: boolean, isCorrect: boolean}[]>([]);
  const [currentTime, setCurrentTime] = useState(0);
  
  // --- ЛОКАЛЬНОЕ СОСТОЯНИЕ ГРОМКОСТИ ---
  const [volume, setVolume] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('gameVolume');
      return saved ? parseFloat(saved) : 0.5;
    }
    return 0.5;
  });
  const [isMuted, setIsMuted] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Сброс при смене песни
  useEffect(() => {
    setAttempt(0);
    setGameStatus('playing');
    setGuesses([]);
    setIsPlaying(false);
    setCurrentTime(0);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.volume = isMuted ? 0 : volume; // Применяем громкость
    }
  }, [targetSong]);

  // Эффект обновления громкости + сохранение
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
    localStorage.setItem('gameVolume', volume.toString());
  }, [volume, isMuted]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    setIsMuted(false);
  };

  const toggleMute = () => setIsMuted(!isMuted);

  const VolumeIcon = () => {
    if (isMuted || volume === 0) return <VolumeX size={18} />;
    if (volume < 0.5) return <Volume1 size={18} />;
    return <Volume2 size={18} />;
  };

  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    } else {
      if (currentTime >= UNLOCK_TIMES[attempt]) {
          audioRef.current.currentTime = 0;
      }
      
      audioRef.current.play();
      setIsPlaying(true);

      if (gameStatus === 'playing') {
        const duration = UNLOCK_TIMES[attempt];
        const remainingTime = (duration - audioRef.current.currentTime) * 1000;

        timeoutRef.current = setTimeout(() => {
          if (audioRef.current) {
            audioRef.current.pause();
            setIsPlaying(false);
            audioRef.current.currentTime = 0;
            setCurrentTime(0); 
          }
        }, Math.max(0, remainingTime));
      }
    }
  };

  const handleGuess = (guess: {id: string, artist: string, title: string}) => {
    const isCorrect = guess.id === targetSong.id;
    setGuesses([...guesses, { title: guess.title, artist: guess.artist, skipped: false, isCorrect }]);

    if (isCorrect) {
      setGameStatus('won');
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    } else {
      const nextAttempt = attempt + 1;
      if (nextAttempt >= MAX_ATTEMPTS) {
        setGameStatus('lost');
      }
      setAttempt(nextAttempt);
    }
  };

  const handleSkip = () => {
    const nextAttempt = attempt + 1;
    setGuesses([...guesses, { title: '', artist: '', skipped: true, isCorrect: false }]);
    if (nextAttempt >= MAX_ATTEMPTS) setGameStatus('lost');
    setAttempt(nextAttempt);
  };

  const progressPercent = (currentTime / TOTAL_DURATION) * 100;

  return (
    <div className="w-full flex flex-col items-center">
      <audio 
        ref={audioRef} 
        src={targetSong.audioUrl} 
        preload="auto" 
        onTimeUpdate={handleTimeUpdate}
        onEnded={() => setIsPlaying(false)}
      />

      <div className="w-full space-y-2 mb-6">
        {Array.from({ length: MAX_ATTEMPTS }).map((_, i) => {
          const guess = guesses[i];
          const isCurrent = i === attempt && gameStatus === 'playing';
          
          return (
            <div key={i} className={classNames(
              "w-full h-10 border rounded flex items-center px-3 text-sm transition-all overflow-hidden whitespace-nowrap",
              {
                "border-[#3e3e3e] bg-transparent text-gray-600": !guess && !isCurrent,
                "border-gray-500 bg-[#2a2a2a]": isCurrent,
                "border-red-500/50 bg-red-500/10 text-gray-300": guess && !guess.isCorrect && !guess.skipped,
                "border-[#1db954]/50 bg-[#1db954]/10 text-white": guess && guess.isCorrect,
                "border-gray-600 bg-gray-800 text-gray-500": guess && guess.skipped,
              }
            )}>
               {guess?.skipped ? <span className="font-bold tracking-widest text-xs">ПРОПУСК</span> : guess ? <span className="truncate">{guess.artist} - {guess.title}</span> : ""}
            </div>
          )
        })}
      </div>

      {/* Progress Bar */}
      <div className="w-full mb-8 select-none relative group cursor-pointer" onClick={(e) => {
          if (gameStatus !== 'playing' && audioRef.current) {
             const rect = e.currentTarget.getBoundingClientRect();
             audioRef.current.currentTime = ((e.clientX - rect.left) / rect.width) * TOTAL_DURATION;
          }
      }}>
        <div className="w-full h-6 bg-[#121213] relative flex border-b border-[#3e3e3e]">
            {UNLOCK_TIMES.slice(0, MAX_ATTEMPTS).map((time, index) => {
              const prevTime = index === 0 ? 0 : UNLOCK_TIMES[index-1];
              const widthPercent = ((time - prevTime) / TOTAL_DURATION) * 100;
              const isActive = index <= attempt || gameStatus !== 'playing';

              return (
                <div key={index} style={{ width: `${widthPercent}%` }}
                  className={classNames("h-full border-r border-[#121213] transition-colors duration-300", isActive ? "bg-[#2a2a2a]" : "bg-[#181818] opacity-50")}
                />
              )
            })}
            <div className="absolute top-0 left-0 h-full bg-[#1db954] transition-all duration-100 ease-linear opacity-80 pointer-events-none" style={{ width: `${progressPercent}%` }} />
            <div className="absolute top-0 h-full w-1 bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)] transition-all duration-100 ease-linear pointer-events-none z-10" style={{ left: `${progressPercent}%` }} />
        </div>
        <div className="flex justify-between text-[10px] text-gray-500 font-mono mt-1"><span>0:00</span><span>{UNLOCK_TIMES[attempt]}s</span><span>0:30</span></div>
      </div>

      {/* КНОПКА PLAY + ГРОМКОСТЬ */}
      <div className="mb-8 flex flex-col items-center gap-4">
        <button onClick={togglePlay} className="w-20 h-20 rounded-full bg-white hover:scale-105 active:scale-95 transition-all flex items-center justify-center shadow-[0_0_30px_rgba(255,255,255,0.15)]">
          {isPlaying ? <Pause className="fill-black text-black ml-0.5" size={32} /> : <Play className="fill-black text-black ml-1.5" size={32} />}
        </button>

        {/* Контроллер громкости под кнопкой Play */}
        <div className="flex items-center gap-2 group p-1.5 rounded-lg hover:bg-white/5 transition-colors">
            <button onClick={toggleMute} className="text-gray-400 hover:text-white transition-colors">
                <VolumeIcon />
            </button>
            <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.05" 
                value={isMuted ? 0 : volume} 
                onChange={handleVolumeChange}
                className="w-20 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-[#1db954] hover:bg-gray-500 transition-all"
            />
        </div>
      </div>

      {/* Игровой интерфейс или результат */}
      {gameStatus === 'playing' ? (
        <div className="w-full space-y-4 animate-in fade-in">
            <SearchInput onGuess={handleGuess} disabled={isPlaying} />
            <div className="flex justify-between items-center px-1">
               <span className="text-xs text-gray-500 font-mono">ПОПЫТКА {attempt + 1} / {MAX_ATTEMPTS}</span>
               <button onClick={handleSkip} className="text-xs font-bold text-gray-400 hover:text-white uppercase tracking-widest transition-colors flex items-center gap-1">
                {attempt < MAX_ATTEMPTS - 1 ? <>Пропустить (+{UNLOCK_TIMES[attempt+1] - UNLOCK_TIMES[attempt]}с) <FastForward size={12} /></> : 'Сдаться'}
               </button>
            </div>
        </div>
      ) : (
        <div className="flex flex-col items-center text-center animate-in zoom-in-95 duration-300 w-full">
           <img src={targetSong.coverUrl} alt="Cover" className="w-48 h-48 rounded-lg shadow-2xl mb-6 border-2 border-[#2a2a2a]" />
           <h2 className="text-3xl font-black mb-2 uppercase tracking-tight">{gameStatus === 'won' ? <span className="text-[#1db954]">Победа!</span> : <span className="text-red-500">Не угадал</span>}</h2>
           <div className="mb-8"><p className="text-xl font-bold text-white">{targetSong.title}</p><p className="text-gray-400">{targetSong.artist}</p></div>
           <button onClick={onNextGame} className="w-full py-4 bg-[#1db954] hover:bg-[#1ed760] text-black font-black uppercase tracking-widest rounded-full transition-all hover:scale-105 shadow-lg">Следующий трек</button>
        </div>
      )}
    </div>
  );
}