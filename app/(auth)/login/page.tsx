import { getServerSession } from "next-auth";
import authOptions from "@/app/utils/auth";
import { redirect } from "next/navigation";
import AuthForm from "@/app/components/AuthForm";

export default async function Login() {
  const session = await getServerSession(authOptions);
  if (session) {
    return redirect("/home");
  }
  return (
    <AuthForm
      heading="Log In"
      switchText="New to Netekflix?"
      switchLinkText="Sign-Up Now"
      switchHref="/sign-up"
    />
  );
}
