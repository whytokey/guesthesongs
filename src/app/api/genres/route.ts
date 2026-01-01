import { NextResponse } from 'next/server';
import { CURATED_PLAYLIST_IDS } from '@/lib/playlists';

export async function GET() {
  // Кэшируем результат на час (3600 сек), чтобы не долбить Deezer при каждой перезагрузке страницы
  const headers = {
    'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=59',
  };

  try {
    // Используем Promise.all, чтобы запросить все плейлисты ОДНОВРЕМЕННО (параллельно), а не по очереди
    // Это ускоряет загрузку в 10 раз
    const requests = CURATED_PLAYLIST_IDS.map(id => 
      fetch(`https://api.deezer.com/playlist/${id}`, { next: { revalidate: 3600 } })
        .then(res => res.json())
        .catch(() => null) // Если один плейлист упал, не ломаем остальные
    );

    const rawPlaylists = await Promise.all(requests);

    // Фильтруем и приводим к красивому виду
    const genres = rawPlaylists
      .filter(pl => pl && !pl.error) // Убираем ошибки
      .map(pl => ({
        id: pl.id.toString(),
        name: pl.title,           // Название берем с Deezer!
        picture: pl.picture_xl || pl.picture_medium, // Картинка с Deezer!
        trackCount: pl.nb_tracks,
        link: pl.link
      }));

    return NextResponse.json(genres, { headers });

  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch genres' }, { status: 500 });
  }
}