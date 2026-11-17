import { NextResponse } from "next/server";
import { getPerfilUsuarioServer } from "@/lib/supabase/get-perfil-usuario";

export const dynamic = "force-dynamic";

export async function GET() {
  const perfilUsuario = await getPerfilUsuarioServer();
  return NextResponse.json(
    { perfilUsuario },
    { headers: { "Cache-Control": "no-store" } }
  );
}
