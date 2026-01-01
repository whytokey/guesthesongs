// src/lib/soundcloud.ts

// SoundCloud часто меняет структуру, но этот метод работает стабильно для получения ID
export async function getSoundCloudClientId(): Promise<string | null> {
  try {
    // 1. Качаем главную страницу
    const homeRes = await fetch("https://soundcloud.com", { cache: 'no-store' });
    const html = await homeRes.text();

    // 2. Ищем ссылки на скрипты (app-*.js), в них зашит ключ
    const scriptRegex = /<script crossorigin src="(https:\/\/a-v2\.sndcdn\.com\/assets\/[^"]+\.js)"><\/script>/g;
    const scripts = [];
    let match;
    while ((match = scriptRegex.exec(html)) !== null) {
      scripts.push(match[1]);
    }

    // 3. Перебираем последние скрипты (обычно ключ в последнем или предпоследнем)
    // Нам нужно найти client_id:"..."
    for (const scriptUrl of scripts.reverse().slice(0, 5)) {
      const scriptRes = await fetch(scriptUrl);
      const scriptText = await scriptRes.text();
      const idMatch = scriptText.match(/client_id:"([a-zA-Z0-9]{32})"/);
      if (idMatch) {
        return idMatch[1];
      }
    }
    return null;
  } catch (e) {
    console.error("Error fetching SC Client ID:", e);
    return null;
  }
}

// Получение треков из плейлиста
export async function getSoundCloudTracks(playlistUrl: string) {
  const clientId = await getSoundCloudClientId();
  if (!clientId) throw new Error("SC Client ID not found");

  // API "Resolve" превращает ссылку на плейлист в данные
  const resolveUrl = `https://api-v2.soundcloud.com/resolve?url=${encodeURIComponent(playlistUrl)}&client_id=${clientId}`;
  
  const res = await fetch(resolveUrl);
  if (!res.ok) return [];
  
  const data = await res.json();
  
  // SoundCloud может вернуть плейлист (kind: playlist) или один трек
  let tracksRaw = [];
  if (data.kind === 'playlist') {
    tracksRaw = data.tracks;
  } else if (data.kind === 'track') {
    tracksRaw = [data];
  }

  // Фильтруем и форматируем
  // Нам нужно получить реальную ссылку на аудио. У SC она спрятана в media.transcodings
  const tracks = tracksRaw
    .filter((t: any) => t.streamable && t.media && t.media.transcodings)
    .map((t: any) => {
      // Ищем progressive stream (обычный mp3), он лучше всего работает в браузере
      const progressive = t.media.transcodings.find((tr: any) => tr.format.protocol === 'progressive');
      const hls = t.media.transcodings.find((tr: any) => tr.format.protocol === 'hls');
      
      return {
        id: `sc-${t.id}`,
        artist: t.user.username, // У SC автор - это user
        title: t.title,
        coverUrl: t.artwork_url ? t.artwork_url.replace('large', 't500x500') : t.user.avatar_url, // Берем HD картинку
        // Сохраняем URL API, который выдаст нам mp3 (мы вызовем его позже)
        audioApiUrl: (progressive || hls)?.url, 
        source: 'soundcloud',
        clientId: clientId // Прокидываем ID дальше
      };
    });

  return tracks;
}

// Финальный шаг: получение MP3 ссылки из API URL
export async function getSoundCloudStream(apiUrl: string, clientId: string) {
  try {
    const res = await fetch(`${apiUrl}?client_id=${clientId}`);
    const data = await res.json();
    return data.url; // Это прямая ссылка на файл
  } catch (e) {
    return null;
  }
}