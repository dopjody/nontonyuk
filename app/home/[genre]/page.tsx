import { MovieGridCard } from "@/app/components/MovieGridCard";
import { authOptions } from "@/app/utils/auth";
import { getMoviesByCategory } from "@/app/utils/movie-queries";
import { getServerSession } from "next-auth";

export default async function CategoryPage({
  params,
}: {
  params: { genre: string };
}) {
  const session = await getServerSession(authOptions);
  const data = await getMoviesByCategory(params.genre, session?.user?.email as string);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 px-5 sm:px-0 mt-10 gap-6">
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
          videoSource={movie.videoSource as string}
          watchListId={movie.WatchLists[0]?.id}
          isInWatchList={movie.WatchLists.length > 0}
        />
      ))}
    </div>
  );
}
