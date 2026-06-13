"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { MovieGridCard } from "@/app/components/MovieGridCard";

function SearchContent() {
    const searchParams = useSearchParams();
    const query = searchParams.get("q") || "";
    const [results, setResults] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (query) {
            setLoading(true);
            fetch(`/api/search?q=${query}`)
                .then((res) => res.json())
                .then((data) => {
                    setResults(data);
                    setLoading(false);
                })
                .catch(() => setLoading(false));
        }
    }, [query]);

    return (
        <div className="max-w-7xl mx-auto px-5 lg:px-8 mt-10 pb-24">
            <h1 className="text-white text-3xl font-bold mb-8">
                {query ? (
                    <>Search Results for: <span className="text-red-500 italic">&quot;{query}&quot;</span></>
                ) : (
                    "Search for Movies & Shows"
                )}
            </h1>

            {!query && (
                <div className="text-gray-400 text-center py-20">
                    Use the search bar above to find movies and TV shows.
                </div>
            )}

            {query && loading && (
                <div className="text-gray-400 text-center py-20">
                    <div className="animate-pulse">Searching...</div>
                </div>
            )}

            {query && !loading && results.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {results.map((movie) => (
                        <MovieGridCard
                            key={movie.id}
                            id={movie.id}
                            title={movie.title}
                            overview={movie.overview || ""}
                            imageString={movie.imageString}
                            age={movie.age}
                            duration={movie.duration}
                            release={movie.release}
                            youtubeString={movie.youtubeString}
                            videoSource={movie.videoSource}
                            isInWatchList={false}
                        />
                    ))}
                </div>
            )}

            {query && !loading && results.length === 0 && (
                <div className="text-gray-400 text-center py-20">
                    No results found for &quot;{query}&quot;
                </div>
            )}
        </div>
    );
}

export default function SearchPage() {
    return (
        <Suspense fallback={
            <div className="max-w-7xl mx-auto px-5 lg:px-8 mt-10">
                <div className="text-gray-400 text-center py-20 animate-pulse">
                    Loading search...
                </div>
            </div>
        }>
            <SearchContent />
        </Suspense>
    );
}
