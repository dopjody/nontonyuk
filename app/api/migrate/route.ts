
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../utils/auth';
import { exec } from 'child_process';
import util from 'util';

const execPromise = util.promisify(exec);

export const dynamic = 'force-dynamic';

export async function GET() {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        console.log("Starting migration...");
        const { stdout, stderr } = await execPromise('./node_modules/.bin/prisma db push --accept-data-loss');
        return NextResponse.json({ success: true, stdout, stderr });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.error("Migration error:", message);
        return NextResponse.json({ success: false, error: message }, { status: 500 });
    }
}
