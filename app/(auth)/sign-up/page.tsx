import { getServerSession } from "next-auth";
import authOptions from "@/app/utils/auth";
import { redirect } from "next/navigation";
import AuthForm from "@/app/components/AuthForm";

export default async function SignUp() {
  const session = await getServerSession(authOptions);
  if (session) {
    return redirect("/home");
  }
  return (
    <AuthForm
      heading="Sign Up"
      switchText="Alredy Have a account?"
      switchLinkText="Log in now!"
      switchHref="/login"
    />
  );
}
