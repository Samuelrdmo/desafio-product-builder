import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Casca } from "@/components/app/casca";
import { CarregamentoInicial } from "@/components/app/esqueletos";
import { COOKIE_MENU, COOKIE_SESSAO_DEMO } from "@/lib/acesso-demo";
import { resumoCobrancas } from "@/lib/dados";

async function SessaoSistema({ children }: { children: React.ReactNode }) {
  const armazenamento = await cookies();
  if (armazenamento.get(COOKIE_SESSAO_DEMO)?.value !== "helena") redirect("/login");
  const menu = armazenamento.get(COOKIE_MENU)?.value;
  return <Casca cobrancasAbertas={resumoCobrancas().pacientes} menuInicial={menu === "1"} possuiCookieMenu={menu === "0" || menu === "1"}>{children}</Casca>;
}

export default function SistemaLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<CarregamentoInicial />}><SessaoSistema>{children}</SessaoSistema></Suspense>;
}
