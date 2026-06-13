
import prisma from "../../utils/db";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

async function createIndexIfNotExists(sql: string, indexName: string): Promise<string | null> {
    try {
        await prisma.$executeRawUnsafe(sql);
        return null;
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        if (message.includes('already exists')) {
            return null;
        }
        console.error(`Failed to create index ${indexName}:`, message);
        return `Index ${indexName}: ${message}`;
    }
}

async function addConstraintIfNotExists(sql: string, constraintName: string): Promise<string | null> {
    try {
        await prisma.$executeRawUnsafe(sql);
        return null;
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        if (message.includes('already exists')) {
            return null;
        }
        console.error(`Failed to add constraint ${constraintName}:`, message);
        return `Constraint ${constraintName}: ${message}`;
    }
}

export async function GET() {
    try {
        console.log("Starting DB Setup...");

        // Create Tables
        await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "Account" (
          "id" TEXT NOT NULL,
          "userId" TEXT NOT NULL,
          "type" TEXT NOT NULL,
          "provider" TEXT NOT NULL,
          "providerAccountId" TEXT NOT NULL,
          "refresh_token" TEXT,
          "access_token" TEXT,
          "expires_at" INTEGER,
          "token_type" TEXT,
          "scope" TEXT,
          "id_token" TEXT,
          "session_state" TEXT,
          "refresh_token_expires_in" INTEGER,
          CONSTRAINT "Account_pkey" PRIMARY KEY ("id")
      );
    `);

        await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "Session" (
          "id" TEXT NOT NULL,
          "sessionToken" TEXT NOT NULL,
          "userId" TEXT NOT NULL,
          "expires" TIMESTAMP(3) NOT NULL,
          CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
      );
    `);

        await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "User" (
          "id" TEXT NOT NULL,
          "name" TEXT,
          "email" TEXT,
          "emailVerified" TIMESTAMP(3),
          "image" TEXT,
          CONSTRAINT "User_pkey" PRIMARY KEY ("id")
      );
    `);

        await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "Movie" (
          "id" INTEGER NOT NULL,
          "imageString" TEXT NOT NULL,
          "title" TEXT NOT NULL,
          "age" INTEGER NOT NULL,
          "duration" DOUBLE PRECISION NOT NULL,
          "overview" TEXT NOT NULL,
          "release" INTEGER NOT NULL,
          "videoSource" TEXT NOT NULL,
          "category" TEXT NOT NULL,
          "youtubeString" TEXT NOT NULL,
          "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
          CONSTRAINT "Movie_pkey" PRIMARY KEY ("id")
      );
    `);

        await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "WatchList" (
          "id" TEXT NOT NULL,
          "userId" TEXT NOT NULL,
          "movieId" INTEGER,
          CONSTRAINT "WatchList_pkey" PRIMARY KEY ("id")
      );
    `);

        await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "VerificationToken" (
          "identifier" TEXT NOT NULL,
          "token" TEXT NOT NULL,
          "expires" TIMESTAMP(3) NOT NULL
      );
    `);

        // Create Indexes
        const indexErrors = (await Promise.all([
            createIndexIfNotExists(`CREATE UNIQUE INDEX "Account_provider_providerAccountId_key" ON "Account"("provider", "providerAccountId");`, "Account_provider_providerAccountId_key"),
            createIndexIfNotExists(`CREATE UNIQUE INDEX "Session_sessionToken_key" ON "Session"("sessionToken");`, "Session_sessionToken_key"),
            createIndexIfNotExists(`CREATE UNIQUE INDEX "User_email_key" ON "User"("email");`, "User_email_key"),
            createIndexIfNotExists(`CREATE UNIQUE INDEX "VerificationToken_token_key" ON "VerificationToken"("token");`, "VerificationToken_token_key"),
            createIndexIfNotExists(`CREATE UNIQUE INDEX "VerificationToken_identifier_token_key" ON "VerificationToken"("identifier", "token");`, "VerificationToken_identifier_token_key"),
        ])).filter(Boolean);

        // Add Foreign Keys
        const constraintErrors = (await Promise.all([
            addConstraintIfNotExists(`ALTER TABLE "Account" ADD CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;`, "Account_userId_fkey"),
            addConstraintIfNotExists(`ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;`, "Session_userId_fkey"),
            addConstraintIfNotExists(`ALTER TABLE "WatchList" ADD CONSTRAINT "WatchList_movieId_fkey" FOREIGN KEY ("movieId") REFERENCES "Movie"("id") ON DELETE SET NULL ON UPDATE CASCADE;`, "WatchList_movieId_fkey"),
        ])).filter(Boolean);

        const warnings = [...indexErrors, ...constraintErrors];

        return NextResponse.json({
            success: true,
            message: "Database tables setup completed!",
            ...(warnings.length > 0 && { warnings }),
        });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        console.error("Setup DB Error:", error);
        return NextResponse.json({ success: false, error: message }, { status: 500 });
    }
}
