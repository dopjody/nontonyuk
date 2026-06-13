
import { NextResponse } from 'next/server';
import { getMovieBoxVideo } from '../../utils/moviebox';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../utils/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) {
        return NextResponse.json({ error: "Invalid or missing ID" }, { status: 400 });
    }

    try {
        const videoSource = await getMovieBoxVideo(id);

        if (!videoSource) {
            return NextResponse.json({ error: "No video source found" }, { status: 404 });
        }

        return NextResponse.json(videoSource);
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
