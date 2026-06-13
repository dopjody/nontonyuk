import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import GithubSignInButton from "@/app/components/GithubSignInButton";
import GoogleSignInButton from "@/app/components/GoggleSignInButton";

interface AuthFormProps {
  heading: string;
  switchText: string;
  switchLinkText: string;
  switchHref: string;
}

export default function AuthForm({
  heading,
  switchText,
  switchLinkText,
  switchHref,
}: AuthFormProps) {
  return (
    <div className="mt-24 rounded bg-black/80 py-10 px-6 md:mt-0 md:max-w-sm md:px-14">
      <form method="post" action="/api/auth/signin">
        <h1 className="text-3xl font-semibold text-white">{heading}</h1>
        <div className="space-y-4 mt-5">
          <Input
            type="email"
            name="email"
            placeholder="Email"
            className="bg-[#333] placeholder:text-xs placeholder:text-gray-400 w-full inline-block"
          />
          <Button
            type="submit"
            variant="destructive"
            className="w-full bg-[#e50914]"
          >
            Sign Up
          </Button>
        </div>
      </form>

      <div className="text-gray-500 text-sm mt-2">
        {switchText}{" "}
        <Link className="text-white hover:underline" href={switchHref}>
          {switchLinkText}
        </Link>
      </div>

      <div className="flex w-full justify-center items-center gap-x-3 mt-6">
        <GithubSignInButton />
        <GoogleSignInButton />
      </div>
      <div className="mt-6 text-gray-500 text-xs text-center">
        &copy; yutupremsatu 2024
      </div>
      <div className="mt-4 text-gray-500 text-xs text-center">
        <a
          href="https://github.com/yutupremsatu/netflix"
          className="text-gray-500 hover:text-white"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub
        </a>{" "}
        |
        <a
          href="mailto:yutupremsatu@gmail.com"
          className="text-gray-500 hover:text-white"
        >
          Email
        </a>
      </div>
    </div>
  );
}
