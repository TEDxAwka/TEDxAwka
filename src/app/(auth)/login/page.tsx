import { AuthError } from "next-auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signIn } from "@/server/auth/config";

const inputClass =
  "w-full rounded-full border border-neutral-200 bg-white px-6 py-3.5 text-sm text-neutral-900 placeholder:text-neutral-500 outline-none transition focus:border-red-600 focus:ring-4 focus:ring-red-600/10";

function BridgeArt() {
  return (
    <svg
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] w-full text-white/25"
      viewBox="0 0 420 460"
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
    >
      <g fill="currentColor">
        <path d="M170 460 L190 150 L228 118 L236 460 Z" />
        <path d="M236 460 L232 180 L266 212 L330 460 Z" opacity="0.8" />
        <path d="M70 460 L90 300 L116 280 L116 460 Z" opacity="0.8" />
        <path d="M116 460 L118 316 L140 324 L174 460 Z" opacity="0.65" />
        <path d="M212 30 L218 68 L246 60 L224 84 L234 112 L212 96 L192 112 L200 84 L182 64 L206 66 Z" />
        <path d="M294 150 L298 170 L316 164 L302 180 L310 196 L294 186 L280 196 L286 178 L274 166 L290 168 Z" opacity="0.8" />
      </g>
      <g stroke="currentColor" strokeWidth="1.2" fill="none" opacity="0.6">
        <path d="M190 160 L40 460 M194 210 L80 460 M198 280 L120 460" />
        <path d="M232 210 L340 460 M240 290 L390 460" />
      </g>
    </svg>
  );
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }> | { error?: string };
}) {
  const { error } = await searchParams;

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
    <main className="min-h-screen bg-white">
      <div className="grid min-h-screen w-full md:grid-cols-2 md:gap-6 md:p-5">
        {/* Brand panel */}
        <aside className="relative hidden flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-b from-black via-[#1d0003] to-[#8a0004] p-8 text-white md:flex">
          <BridgeArt />
          <p className="relative z-10 flex items-baseline text-3xl font-extrabold tracking-tighter">
            <span className="text-red-600">TED</span>
            <sup className="text-base text-red-600">x</sup>
            <span className="ml-1.5 text-3xl font-light">Awka</span>
          </p>
          <div className="relative z-10">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-red-300">
              CMS
            </p>
            <p className="mt-2 text-3xl font-medium leading-tight tracking-tight">
              Ideas worth spreading.
            </p>
          </div>
        </aside>

        {/* Form */}
        <section className="flex items-center justify-center px-6 py-10 md:px-10">
          <form action={login} className="w-full max-w-sm">
            <p className="mb-6 flex items-baseline text-2xl font-extrabold tracking-tighter md:hidden">
              <span className="text-red-600">TED</span>
              <sup className="text-sm text-red-600">x</sup>
              <span className="ml-1 text-2xl font-light">Awka</span>
            </p>
            <h1 className="text-center text-2xl font-semibold tracking-tight md:text-left">
              Sign in to the CMS
            </h1>
            <p className="mt-2 text-center text-sm text-neutral-500 md:text-left">
              Manage speakers, sessions, tickets and more.
            </p>

            {error === "credentials" ? (
              <p
                role="alert"
                className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                That email or password isn’t right. Please try again.
              </p>
            ) : null}

            <div className="mt-8 space-y-4">
              <div>
                <label className="sr-only" htmlFor="email">Email</label>
                <input
                  className={inputClass}
                  autoComplete="email"
                  id="email"
                  name="email"
                  placeholder="Email"
                  type="email"
                  required
                />
              </div>
              <div>
                <label className="sr-only" htmlFor="password">Password</label>
                <input
                  className={inputClass}
                  autoComplete="current-password"
                  id="password"
                  minLength={8}
                  name="password"
                  placeholder="Password"
                  type="password"
                  required
                />
              </div>
            </div>

            <button
              className="mt-6 flex w-full items-center justify-between rounded-full bg-[#212325] px-7 py-4 text-sm font-semibold text-white transition hover:bg-red-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-600/30"
              type="submit"
            >
              <span className="flex-1 text-center">Sign in</span>
              <span aria-hidden="true">→</span>
            </button>

            <p className="mt-8 text-center text-xs text-neutral-600">
              Not an admin?{" "}
              <Link className="font-medium text-red-700 hover:underline" href="/">
                Back to the site
              </Link>
            </p>
          </form>
        </section>
      </div>
    </main>
  );
}
