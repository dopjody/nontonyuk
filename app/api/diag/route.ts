
import { NextResponse } from 'next/server';
import prisma from '../../utils/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../utils/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const count = await prisma.movie.count();

        const envStatus = {
            DATABASE_URL: !!process.env.DATABASE_URL,
            DIRECT_URL: !!process.env.DIRECT_URL,
        };

        return NextResponse.json({
            status: "ok",
            movieCount: count,
            env: envStatus,
            message: count === 0 ? "Database is empty!" : "Database has data."
        });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json({
            status: "error",
            message: message,
        }, { status: 500 });
    }
}
