"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function LoginPage() {
  const router = useRouter();
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [logoError, setLogoError] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setLogoError(true);
    }
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMsg("Credenciais inválidas ou usuário não encontrado.");
        setLoading(false);
        return;
      }

      router.replace("/nova-submissao");
      router.refresh();
    } catch {
      setErrorMsg("Erro ao autenticar com o servidor.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-fundo flex items-center justify-center p-4">
      <Card padding="lg" className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center space-y-2.5">
          <div className="h-10 flex items-center justify-center">
            {!logoError ? (
              <img
                ref={imgRef}
                src="/logo.png"
                alt="GR INOVAÇÃO"
                className="h-10 w-auto object-contain"
                onError={() => setLogoError(true)}
              />
            ) : (
              <div className="inline-flex items-center px-3.5 py-1.5 rounded-md bg-grafite text-white">
                <span className="text-sm font-bold tracking-wider uppercase">
                  GR INOVAÇÃO
                </span>
              </div>
            )}
          </div>
          <p className="text-xs font-medium uppercase tracking-wider text-grafite-muted">
            Gestão de Inovação e Melhoria Contínua
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="block text-xs font-medium text-grafite"
            >
              E-mail Corporativo
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nome@metalurgicagr.com.br"
              className="w-full h-10 px-3 text-sm bg-superficie text-grafite border border-borda rounded-md focus:outline-none focus:ring-2 focus:ring-primaria/30 focus:border-primaria"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="block text-xs font-medium text-grafite"
            >
              Senha
            </label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full h-10 px-3 text-sm bg-superficie text-grafite border border-borda rounded-md focus:outline-none focus:ring-2 focus:ring-primaria/30 focus:border-primaria"
            />
          </div>

          {errorMsg && (
            <div className="px-3 py-2 rounded-md bg-critico-light border border-critico/30 text-xs font-medium text-critico">
              {errorMsg}
            </div>
          )}

          <Button type="submit" variant="primary" fullWidth disabled={loading}>
            {loading ? "Autenticando..." : "Acessar Sistema"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
