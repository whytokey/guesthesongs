import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get('q');

  if (!query) return NextResponse.json([]);

  try {
    // Поиск в Deezer
    const res = await fetch(`https://api.deezer.com/search?q=${encodeURIComponent(query)}&limit=5`);
    const data = await res.json();
    
    if (!data.data) return NextResponse.json([]);

    const results = data.data.map((track: any) => ({
        id: track.id.toString(),
        artist: track.artist.name,
        title: track.title,
    }));

    return NextResponse.json(results);
  } catch (error) {
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }
}