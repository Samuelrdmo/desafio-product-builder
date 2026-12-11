import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { FormularioLogin } from "@/components/app/formulario-login";

export const metadata: Metadata = { title: "Entrar · Clínica Aurora" };

export default function Login() {
  return (
    <main id="conteudo" className="bg-canvas grid min-h-dvh gap-2 p-2 md:grid-cols-[0.9fr_1.1fr]">
      <aside className="aurora-sidebar relative hidden min-h-full flex-col overflow-hidden rounded-painel p-10 text-white md:flex lg:p-14">
        <Image src="/brand/logo-aurora-branca.png" alt="Aurora Clínica de Estética" width={1254} height={1254} sizes="144px" className="relative z-10 h-auto w-36" loading="eager" />
        <div className="relative z-10 my-auto max-w-[450px] py-14">
          <p className="text-label mb-5 font-semibold tracking-[0.15em] text-white/70 uppercase">Gestão com cuidado</p>
          <h2 className="text-4xl leading-[1.18] font-semibold tracking-[-0.035em] lg:text-5xl">Mais clareza para cuidar do que importa.</h2>
          <p className="mt-6 max-w-[34ch] text-base leading-relaxed text-white/80">Os números, os pacientes e os próximos passos da sua clínica. Tudo no mesmo lugar.</p>
        </div>
        <svg className="pointer-events-none absolute right-[-32%] bottom-[-10%] h-[70%] w-[130%] text-white/15" viewBox="0 0 600 700" fill="none" aria-hidden><path d="M60 740C20 460 540 610 590 110M-40 670C45 430 490 450 560-50" stroke="currentColor" strokeWidth="1" /></svg>
      </aside>
      <section className="bg-card flex min-w-0 flex-col justify-center rounded-painel border px-6 py-12 sm:px-12 lg:px-20">
        <div className="mx-auto w-full max-w-[400px]">
          <div className="bg-indigo mb-10 inline-flex rounded-bloco p-3 md:hidden"><Image src="/brand/simbolo-aurora-branco.png" alt="Clínica Aurora" width={40} height={40} className="size-10 object-contain" /></div>
          <Link href="/" className="text-body-sm text-muted-foreground hover:text-foreground foco-anel mb-8 inline-flex items-center gap-2 rounded-controle"><ArrowLeft className="size-4" aria-hidden />Voltar à apresentação</Link>
          <p className="text-label text-indigo mb-3 font-semibold tracking-[0.1em] uppercase">Clínica Aurora</p>
          <h1 className="text-heading-1">Bem-vinda, Dra. Helena</h1>
          <p className="text-muted-foreground mt-3 text-body leading-relaxed">Entre para acompanhar o dia a dia da sua clínica.</p>
          <FormularioLogin />
          <p className="text-caption text-muted-foreground mt-8 border-t pt-5 leading-relaxed">Acesso fictício para apresentação. Os dados de entrada já estão preenchidos.</p>
        </div>
      </section>
    </main>
  );
}
