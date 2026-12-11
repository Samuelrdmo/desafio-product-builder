"use client";

import { useActionState, useState } from "react";
import { ArrowRight, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { entrarNaDemonstracao } from "@/app/acoes-acesso";
import { EMAIL_DEMO, SENHA_DEMO } from "@/lib/acesso-demo";
import { Botao } from "@/components/ds/primitivos";
import { Input } from "@/components/ui/input";

export function FormularioLogin() {
  const [estado, enviar, entrando] = useActionState(entrarNaDemonstracao, { erro: null });
  const [visivel, setVisivel] = useState(false);
  return (
    <form action={enviar} className="mt-8 space-y-5" aria-busy={entrando}>
      <div className="space-y-2"><label htmlFor="email" className="text-body-sm font-semibold">E-mail</label><Input id="email" name="email" type="email" defaultValue={EMAIL_DEMO} autoComplete="username" required disabled={entrando} aria-invalid={!!estado.erro} aria-describedby={estado.erro ? "erro-login" : undefined} /></div>
      <div className="space-y-2"><label htmlFor="senha" className="text-body-sm font-semibold">Senha</label><div className="relative"><Input id="senha" name="senha" type={visivel ? "text" : "password"} defaultValue={SENHA_DEMO} autoComplete="current-password" required disabled={entrando} className="pr-11" aria-invalid={!!estado.erro} aria-describedby={estado.erro ? "erro-login" : undefined} /><button type="button" onClick={() => setVisivel(!visivel)} className="text-muted-foreground hover:text-foreground foco-anel absolute top-0 right-0 flex size-10 items-center justify-center rounded-controle" aria-label={visivel ? "Ocultar senha" : "Mostrar senha"}>{visivel ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}</button></div></div>
      {estado.erro && <p id="erro-login" role="alert" className="text-body-sm text-perda rounded-bloco border border-perda/15 bg-perda-soft/60 p-3 leading-relaxed">{estado.erro}</p>}
      <Botao type="submit" className="w-full" disabled={entrando}>{entrando ? <><LoaderCircle className="size-4 motion-safe:animate-spin" aria-hidden />Entrando…</> : <>Entrar<ArrowRight className="size-4" aria-hidden /></>}</Botao>
    </form>
  );
}
