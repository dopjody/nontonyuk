import MovieVideo from "../components/MovieVideo";
import RecentlyAdded from "../components/RecentlyAdded";
import Copyright from "../components/Copyright";

export const dynamic = 'force-dynamic';

export default function HomePage() {
  return (
    <div className="p-5 lg:p-0">
      <MovieVideo />
      <h1 className="text-3xl font-bold">Recently Added</h1>
      <RecentlyAdded />
      <br></br>
      <br></br>

      <div className="mt-6">
        <Copyright />
      </div>
    </div>
  );
}
