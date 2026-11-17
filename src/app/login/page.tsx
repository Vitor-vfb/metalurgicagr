"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

      router.replace("/minhas-submissoes");
      router.refresh();
    } catch {
      setErrorMsg("Erro ao autenticar com o servidor.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      {/* Metade Esquerda — Identidade Institucional Escura */}
      <section className="bg-[#292D30] text-white flex flex-col items-center justify-between p-10 lg:p-16 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(82,107,96,0.18),transparent_70%)]"
        />

        <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center">
          <img
            src="/logobranca.png"
            alt="Logo da empresa"
            className="w-64 sm:w-80 lg:w-96 h-auto object-contain mb-6"
          />
          <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-white">
            Inova GR
          </h1>
          <p className="text-sm text-gray-300 text-center max-w-sm mt-2">
            Programa de Propostas de Melhorias e Inovação
          </p>
        </div>

        <footer className="relative z-10 w-full max-w-sm border-t border-white/10 pt-4 mt-10 text-center text-xs text-gray-400">
          Metalúrgica GR · Sistema de Melhoria Contínua e Inovação
        </footer>
      </section>

      {/* Metade Direita — Área Limpa de Acesso */}
      <main className="bg-white flex flex-col items-center justify-center p-8 sm:p-12 lg:p-16">
        <div className="w-full max-w-md">
          <h2 className="text-2xl font-bold text-[#292D30]">
            Acesso ao Painel
          </h2>
          <p className="text-sm text-gray-600 mt-1.5 mb-8">
            Entre com suas credenciais corporativas para gerenciar contribuições
            e ações.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2"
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
                className="w-full h-12 px-4 text-sm text-[#292D30] bg-[#F8F9F8] focus:bg-white rounded-xl border border-gray-300 focus:border-[#526B60] focus:ring-2 focus:ring-[#526B60]/20 outline-none transition-all"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2"
              >
                Senha
              </label>
              <div className="relative flex items-center">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-12 pl-4 pr-12 text-sm text-[#292D30] bg-[#F8F9F8] focus:bg-white rounded-xl border border-gray-300 focus:border-[#526B60] focus:ring-2 focus:ring-[#526B60]/20 outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  className="absolute right-3 p-1.5 rounded-lg text-gray-400 hover:text-[#292D30] hover:bg-gray-200/60 transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {errorMsg && (
              <div className="px-4 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 mt-3 rounded-xl bg-gradient-to-r from-[#526B60] to-[#3E534A] hover:from-[#465C52] hover:to-[#32443C] text-white font-semibold text-sm shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Acessando...
                </>
              ) : (
                "Acessar Sistema"
              )}
            </button>
          </form>

          <div className="my-7 border-t border-gray-200" />

          <Link
            href="/enviar"
            className="bg-[#F8F9F8] hover:bg-[#526B60]/10 border border-gray-200 hover:border-[#526B60]/40 rounded-xl p-4 flex items-center justify-between gap-3 transition-colors group"
          >
            <div>
              <p className="text-xs text-gray-500">
                Quer apenas enviar uma melhoria ou ideia?
              </p>
              <p className="text-sm font-semibold text-[#292D30] group-hover:text-[#526B60] transition-colors">
                Acessar formulário direto (sem login)
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-[#526B60] group-hover:translate-x-0.5 transition-all shrink-0" />
          </Link>
        </div>
      </main>
    </div>
  );
}
