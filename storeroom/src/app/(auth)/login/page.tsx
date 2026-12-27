"use client";

import { useState } from "react";
import Link from "next/link";

import { useLogin } from "@/hooks/useLogin";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import Image from "next/image";

export default function LoginPage() {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  const { login, loading, error } = useLogin();

  async function loginHandler(e: React.FormEvent) {
    e.preventDefault();

    await login(email, password);
  }

  return (
    <main className="min-h-screen bg-[#fbfaf8] text-slate-950">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
        {/* LEFT SIDE */}
        <section
          className="
            relative
            hidden
            overflow-hidden
            border-r
            border-white/10
            bg-[#211d19]
            text-white
            lg:flex
          "
        >
          {/* GRID BACKGROUND */}
          <div className="absolute inset-0 opacity-30">
            <div className="h-full w-full bg-[linear-gradient(to_right,#f9731620_1px,transparent_1px),linear-gradient(to_bottom,#f9731620_1px,transparent_1px)] bg-[size:6rem_6rem]" />
          </div>

          {/* ORANGE BLUR */}
          <div className="absolute left-20 top-20 h-72 w-72 rounded-full bg-orange-500/10 blur-3xl" />

          <div className="relative flex flex-1 flex-col justify-between p-14">
            {/* LOGO */}
            <div className="flex items-center gap-3">
              <div className="relative h-12 w-12 overflow-hidden rounded-2xl">
                <Image
                  src="/logo.jpeg"
                  alt="Storeroom Logo"
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">
                  <span className="text-white">Store</span>
                  <span className="text-orange-500">room</span>
                </h1>
                <p className="text-sm text-white/55">
                  Retail, made clearer
                </p>
              </div>
            </div>

            {/* HERO TEXT */}
            <div className="max-w-xl">
              <div
                className="
        mb-6
        inline-flex
        items-center
        rounded-full
        border
        border-orange-500/20
        bg-orange-500/10
        px-4
        py-2
        text-sm
        font-medium
        text-orange-600
        dark:text-orange-400
      "
              >
                Modern SaaS Inventory Platform
              </div>

              <h2
                className="
        text-5xl
        font-black
        leading-[1]
        tracking-tight
      "
              >
                Run your shop <span className="text-orange-500">smarter.</span>
              </h2>

              <p
                className="
        mt-8
        max-w-md
        text-lg
        leading-relaxed
        text-zinc-600
        dark:text-zinc-400
      "
              >
                Track stock, record every sale, and see what is happening across your shop from one clear dashboard.
              </p>
            </div>

            {/* FOOTER */}
            <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-5">
              <p className="text-sm font-semibold text-white/90">Sales, stock, and customer balances.</p>
              <p className="mt-2 text-xs leading-5 text-white/60">A clear picture of your shop, without chasing through notebooks.</p>
            </div>
          </div>
        </section>

        {/* RIGHT SIDE */}
        <section
          className="
            flex
            items-center
            justify-center
            bg-[#fbfaf8]
            p-6
          "
        >
          <div className="w-full max-w-md">
            {/* MOBILE LOGO */}
            <div className="mb-10 flex items-center gap-3 lg:hidden">
              <div className="relative h-11 w-11 overflow-hidden rounded-2xl">
                <Image
                  src="/logo.jpeg"
                  alt="Storeroom Logo"
                  fill
                  sizes="44px"
                  className="object-cover"
                />
              </div>
              <div>
                <h1 className="text-lg font-bold">
                  <span className="text-slate-950">Store</span>
                  <span className="text-orange-500">room</span>
                </h1>
                <p className="text-sm text-zinc-500">
                  Retail operations, together
                </p>
              </div>
            </div>

            {/* HEADING */}
            <div className="mb-8 space-y-3">
              <h2
                className="
                  text-4xl
                  font-black
                  tracking-tight
                  sm:text-5xl
                "
              >
                Welcome back
              </h2>

              <p className="text-base text-zinc-500 dark:text-zinc-400">
                Sign in to manage your store.
              </p>
            </div>

            {/* FORM CARD */}
            <Card
              className="
                rounded-3xl
                border-zinc-200/80
                bg-white
                shadow-[0_24px_70px_-45px_rgba(15,23,42,.35)]
                backdrop-blur-xl
              "
            >
              <CardContent className="p-6 sm:p-8">
                <form className="space-y-6" onSubmit={loginHandler}>
                  {/* EMAIL */}
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium">
                      Email Address
                    </Label>

                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      className="
                        h-11
                        border-zinc-300
                        bg-transparent
                        placeholder:text-zinc-400
                        focus-visible:border-orange-500
                        focus-visible:ring-0
                        dark:border-zinc-700
                      "
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  {/* PASSWORD */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password" className="text-sm font-medium">
                        Password
                      </Label>

                      <Link href={"/forgot-password"}>
                        <button
                          type="button"
                          className="
                          text-sm
                          text-zinc-500
                          transition
                          hover:text-orange-500
                        "
                        >
                          Forgot Password?
                        </button>
                      </Link>
                    </div>

                    <Input
                      id="password"
                      type="password"
                      placeholder="Enter your password"
                      className="
                        h-11
                        border-zinc-300
                        bg-transparent
                        placeholder:text-zinc-400
                        focus-visible:border-orange-500
                        focus-visible:ring-0
                        dark:border-zinc-700
                      "
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>

                  {/* ERROR */}
                  {error && (
                    <div className="rounded-lg bg-red-50 p-3 dark:bg-red-950/20">
                      <p className="text-sm font-medium text-red-500">
                        {error}
                      </p>
                    </div>
                  )}

                  {/* BUTTON */}
                  <Button
                    type="submit"
                    disabled={loading}
                    className="
                      h-11
                      w-full
                      rounded-xl
                      bg-orange-500
                      text-base
                      font-semibold
                      text-white
                      transition-all
                      hover:bg-orange-600
                      disabled:opacity-50
                      disabled:cursor-not-allowed
                    "
                  >
                    {loading ? "Logging in..." : "Login to Dashboard"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Register Link */}
            <div className="mt-6 text-center">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Don&apos;t have an account?{" "}
                <Link
                  href="/register"
                  className="font-medium text-orange-500 transition hover:text-orange-600 hover:underline dark:hover:text-orange-400"
                >
                  Create an account
                </Link>
              </p>
            </div>

            <p className="mt-4 text-center text-xs text-zinc-500 dark:text-zinc-400">
              Secure access for your inventory system.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
