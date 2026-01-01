import InfiniteGame from '@/components/InfiniteGame';

export default function Home() {
  return (
    <main className="min-h-screen bg-[#121213] text-white flex flex-col">
      {/* Шапка сайта */}
      <header className="border-b border-[#2a2a2a] py-6 bg-[#181818]/50 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 flex justify-between items-center">
          {/* <h1 className="text-2xl font-black tracking-tighter">
            УГАДАЙ<span className="text-[#1db954]"> ТРЕК</span>
          </h1>
          <div className="text-xs font-mono text-gray-500 border border-gray-700 px-2 py-1 rounded">
            BETA
          </div> */}
        </div>
      </header>

      {/* Основной контент - здесь живет игра */}
      <div className="flex-1 flex flex-col items-center justify-center p-4">
        <InfiniteGame />
      </div>

      {/* Подвал */}
      <footer className="py-6 text-center text-xs text-gray-600">
        <p>Powered by Next.js & Deezer API</p>
      </footer>
    </main>
  );
}