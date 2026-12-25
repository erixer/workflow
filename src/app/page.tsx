"use client";
import { useState, useEffect } from "react";
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import { misconfigured, supabase } from "@/lib/store";
import { me } from "@/lib/demo";
import { Logo, Splash } from "@/components/common";
import { Workspace } from "@/components/Workspace";
export default function Page() {
  const [client] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: 1 } } }),
  );
  const [user, set] = useState<string | null>();
  const [register, toggle] = useState(false),
    [message, say] = useState("");
  useEffect(() => {
    if (!supabase) {
      set(me.id);
      return;
    }
    const { data } = supabase.auth.onAuthStateChange((_, session) => {
      if (!session) client.clear();
      set(session?.user.id || null);
    });
    return () => data.subscription.unsubscribe();
  }, [client]);
  if (misconfigured) return <p>Lengkapi pengaturan Supabase di .env.local</p>;
  if (user === undefined) return <Splash label="Memeriksa sesi…" />;
  if (!user)
    return (
      <div className="center">
        <form
          className="panel auth"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            const credentials = {
              email: String(form.get("email")),
              password: String(form.get("password")),
            };
            say("Memproses…");
            const { error } = register
              ? await supabase!.auth.signUp({
                  ...credentials,
                  options: { data: { name: form.get("name") } },
                })
              : await supabase!.auth.signInWithPassword(credentials);
            say(
              error
                ? error.message
                : register
                  ? "Cek email untuk verifikasi akun."
                  : "",
            );
          }}
        >
          <Logo />
          <h2>{register ? "Buat akun" : "Masuk ke workspace"}</h2>
          {register && (
            <input name="name" required placeholder="Nama lengkap" />
          )}
          <input type="email" placeholder="Email" name="email" required />
          <input
            type="password"
            name="password"
            placeholder="Kata sandi"
            minLength={8}
            required
          />
          <button className="primary">{register ? "Daftar" : "Masuk"}</button>
          <button
            type="button"
            onClick={() => {
              toggle(!register);
              say("");
            }}
          >
            {register ? "Sudah punya akun? Masuk" : "Buat akun baru"}
          </button>
          <p>{message}</p>
        </form>
      </div>
    );
  return (
    <QueryClientProvider client={client}>
      <Workspace key={user} user={user} />
    </QueryClientProvider>
  );
}
