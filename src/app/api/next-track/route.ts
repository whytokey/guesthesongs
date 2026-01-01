import { NextRequest, NextResponse } from 'next/server';

// Дефолтный плейлист (если всё сломалось)
const DEFAULT_PLAYLIST_ID = "1116190041"; 

export async function GET(req: NextRequest) {
  const headers = { 'Cache-Control': 'no-store, max-age=0' };

  try {
    const { searchParams } = new URL(req.url);
    
    // Мы можем получить либо конкретный ID, либо текстовый запрос
    const userPlaylistId = searchParams.get('playlist'); // ID
    const genreQuery = searchParams.get('query');        // Текст (Rock, Pop...)

    let targetPlaylistId = DEFAULT_PLAYLIST_ID;

    // --- ЛОГИКА 1: ДИНАМИЧЕСКИЙ ПОИСК ПЛЕЙЛИСТА ---
    if (genreQuery) {
      // 1. Ищем плейлисты по слову (берем топ-15, чтобы был рандом)
      const searchRes = await fetch(
        `https://api.deezer.com/search/playlist?q=${encodeURIComponent(genreQuery)}&limit=15`,
        { cache: 'no-store' }
      );
      
      const searchData = await searchRes.json();
      
      // Если нашли плейлисты - выбираем случайный из них!
      // Это круто, потому что каждый раз "Рок" будет немного разным плейлистом
      if (searchData.data && searchData.data.length > 0) {
        // Фильтруем совсем мелкие плейлисты (меньше 10 треков), чтобы не попасть на мусор
        const goodPlaylists = searchData.data.filter((pl: any) => pl.nb_tracks > 10);
        
        if (goodPlaylists.length > 0) {
           const randomPlaylist = goodPlaylists[Math.floor(Math.random() * goodPlaylists.length)];
           targetPlaylistId = randomPlaylist.id;
        }
      }
    } 
    // --- ЛОГИКА 2: ЕСЛИ ПЕРЕДАЛИ КОНКРЕТНЫЙ ID ---
    else if (userPlaylistId) {
       const match = userPlaylistId.match(/playlist\/(\d+)/);
       if (match && match[1]) targetPlaylistId = match[1];
       else if (/^\d+$/.test(userPlaylistId)) targetPlaylistId = userPlaylistId;
    }

    // --- ЛОГИКА 3: ЗАГРУЗКА ТРЕКОВ (Как и раньше) ---
    const res = await fetch(`https://api.deezer.com/playlist/${targetPlaylistId}/tracks?limit=100`, { 
        cache: 'no-store' 
    });
    
    if (!res.ok) throw new Error('Deezer API error');
    const data = await res.json();

    if (data.error || !data.data || data.data.length === 0) {
       return NextResponse.json({ error: 'Плейлист пуст' }, { status: 404 });
    }

    const validTracks = data.data.filter((t: any) => t.preview && t.readable);

    if (validTracks.length === 0) {
      return NextResponse.json({ error: 'Нет треков с превью' }, { status: 404 });
    }

    const randomTrack = validTracks[Math.floor(Math.random() * validTracks.length)];

    return NextResponse.json({
      id: randomTrack.id.toString(),
      artist: randomTrack.artist.name,
      title: randomTrack.title,
      coverUrl: randomTrack.album.cover_xl || randomTrack.album.cover_medium,
      audioUrl: randomTrack.preview,
      link: randomTrack.link,
      // Можно вернуть название плейлиста, чтобы показать юзеру, откуда трек
      playlistName: data.title 
    }, { headers });

  } catch (error: any) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}