import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn } from "@/server/auth/config";

export default async function LoginPage() {
  async function login(formData: FormData): Promise<void> {
    "use server";
    try {
      await signIn("credentials", {
        email: String(formData.get("email") ?? ""),
        password: String(formData.get("password") ?? ""),
        redirectTo: "/admin",
      });
    } catch (error) {
      if (error instanceof AuthError) redirect("/login?error=credentials");
      throw error;
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-4 py-12">
      <form action={login} className="w-full max-w-sm rounded-xl border border-neutral-200 bg-white p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-red-700">TEDxAwka CMS</p>
        <h1 className="mt-3 text-2xl font-semibold">Sign in</h1>
        <label className="mt-6 block text-sm font-medium" htmlFor="email">Email</label>
        <input className="mt-2 w-full rounded-md border border-neutral-300 px-3 py-2.5" autoComplete="email" id="email" name="email" type="email" required />
        <label className="mt-4 block text-sm font-medium" htmlFor="password">Password</label>
        <input className="mt-2 w-full rounded-md border border-neutral-300 px-3 py-2.5" autoComplete="current-password" id="password" name="password" type="password" minLength={8} required />
        <button className="mt-6 w-full rounded-md bg-red-700 px-4 py-3 text-sm font-semibold text-white hover:bg-red-800" type="submit">Sign in</button>
      </form>
    </main>
  );
}
