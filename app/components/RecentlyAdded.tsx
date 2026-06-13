import { MovieGridCard } from "./MovieGridCard";
import { getServerSession } from "next-auth";
import { authOptions } from "../utils/auth";
import { getRecentMovies } from "../utils/movie-queries";

export default async function RecentlyAdded() {
  const session = await getServerSession(authOptions);
  const data = await getRecentMovies((session?.user?.email as string) || "");

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 mt-8 gap-6">
      {data.map((movie) => (
        <MovieGridCard
          key={movie.id}
          id={movie.id}
          title={movie.title}
          overview={movie.overview}
          imageString={movie.imageString}
          age={movie.age}
          duration={movie.duration}
          release={movie.release}
          youtubeString={movie.youtubeString}
          videoSource={movie.videoSource}
          watchListId={movie.WatchLists[0]?.id}
          isInWatchList={movie.WatchLists.length > 0}
        />
      ))}
    </div>
  );
}
