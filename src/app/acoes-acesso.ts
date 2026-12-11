"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE_SESSAO_DEMO, credenciaisDemoValidas } from "@/lib/acesso-demo";

export async function entrarNaDemonstracao(_anterior: { erro: string | null }, dados: FormData): Promise<{ erro: string | null }> {
  if (!credenciaisDemoValidas(dados.get("email"), dados.get("senha"))) {
    return { erro: "Use o e-mail e a senha do exemplo: helena@clinicaaurora.com.br · aurora123." };
  }
  const armazenamento = await cookies();
  armazenamento.set(COOKIE_SESSAO_DEMO, "helena", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" });
  redirect("/painel");
}

export async function sairDaDemonstracao() {
  (await cookies()).delete(COOKIE_SESSAO_DEMO);
  redirect("/login");
}
