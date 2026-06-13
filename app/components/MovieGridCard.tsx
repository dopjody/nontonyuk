import Image from "next/image";
import { MovieCard } from "./MovieCard";
import { FALLBACK_IMAGE } from "@/app/utils/constants";

interface MovieGridCardProps {
  id: string;
  title: string;
  overview: string;
  imageString: string;
  age: number;
  duration: number;
  release: number;
  youtubeString: string;
  videoSource: string;
  watchListId?: string;
  isInWatchList: boolean;
}

export function MovieGridCard({
  id,
  title,
  overview,
  imageString,
  age,
  duration,
  release,
  youtubeString,
  videoSource,
  watchListId = "",
  isInWatchList,
}: MovieGridCardProps) {
  const posterUrl = imageString || FALLBACK_IMAGE;

  return (
    <div className="relative h-60">
      <Image
        src={posterUrl}
        alt={title || "Movie"}
        width={500}
        height={400}
        className="rounded-sm absolute w-full h-full object-cover"
        unoptimized
      />
      <div className="h-60 relative z-10 w-full transform transition duration-500 hover:scale-125 opacity-0 hover:opacity-100">
        <div className="bg-gradient-to-b from-transparent via-black/50 to-black z-10 w-full h-full rounded-lg flex items-center justify-center border">
          <Image
            src={posterUrl}
            alt={title || "Movie"}
            width={800}
            height={800}
            className="absolute w-full h-full -z-10 rounded-lg object-cover"
            unoptimized
          />
          <MovieCard
            key={id}
            age={age}
            movieId={id}
            overview={overview}
            time={duration}
            title={title}
            wachtListId={watchListId}
            watchList={isInWatchList}
            year={release}
            youtubeUrl={youtubeString}
            videoSource={videoSource}
          />
        </div>
      </div>
    </div>
  );
}
