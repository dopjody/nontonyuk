import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../utils/auth';
import { getMoviesByCategory, getRecentMovies } from '../../utils/movie-queries';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');

    const session = await getServerSession(authOptions);
    const userId = session?.user?.email || "";

    try {
        const movies = category
            ? await getMoviesByCategory(category, userId)
            : await getRecentMovies(userId);

        return NextResponse.json({ success: true, movies });
    } catch (error: any) {
        console.error('Error fetching movies:', error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
