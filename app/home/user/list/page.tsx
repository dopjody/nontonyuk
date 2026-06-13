import { MovieGridCard } from "@/app/components/MovieGridCard";
import { authOptions } from "@/app/utils/auth";
import prisma from "@/app/utils/db";
import { getServerSession } from "next-auth";

async function getData(userId: string) {
  const data = await prisma.watchList.findMany({
    where: {
      userId: userId,
    },
    select: {
      Movie: {
        select: {
          title: true,
          age: true,
          duration: true,
          imageString: true,
          overview: true,
          release: true,
          id: true,
          WatchLists: true,
          youtubeString: true,
          videoSource: true,
        },
      },
    },
  });

  return data;
}

export default async function Watchlist() {
  const session = await getServerSession(authOptions);
  const data = await getData(session?.user?.email as string);
  return (
    <>
      <h1 className="text-white text-4xl font-bold underline mt-10 px-5 sm:px-0">
        Your watchlist
      </h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 px-5 sm:px-0 mt-10 gap-6">
        {data.map((movie) => (
          <MovieGridCard
            key={movie.Movie?.id}
            id={movie.Movie?.id as string}
            title={movie.Movie?.title as string}
            overview={movie.Movie?.overview as string}
            imageString={movie.Movie?.imageString as string}
            age={movie.Movie?.age as number}
            duration={movie.Movie?.duration as number}
            release={movie.Movie?.release as number}
            youtubeString={movie.Movie?.youtubeString as string}
            videoSource={movie.Movie?.videoSource as string}
            watchListId={movie.Movie?.WatchLists[0]?.id as string}
            isInWatchList={(movie.Movie?.WatchLists.length as number) > 0}
          />
        ))}
      </div>
    </>
  );
}
