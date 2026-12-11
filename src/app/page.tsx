import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Code2, LayoutDashboard, PenTool } from "lucide-react";
import { APRESENTACAO } from "@/lib/apresentacao";

export const metadata: Metadata = {
  title: "Desafio Product Builder · Samuel Ramos",
  description: "Conheça o projeto Clínica Aurora, desenvolvido por Samuel Ramos. Acesse o painel, o código no GitHub e o design no Figma.",
};

export default function Apresentacao() {
  return (
    <main id="conteudo" className="bg-canvas min-h-dvh p-2">
      <div className="bg-card flex min-h-[calc(100dvh-1rem)] flex-col rounded-painel border">
        <header className="mx-auto flex w-full max-w-[1160px] flex-wrap items-center justify-between gap-3 px-6 py-6 md:px-10">
          <p className="text-body-sm font-semibold tracking-[-0.01em]">Samuel Ramos<span className="text-muted-foreground mx-3 font-normal" aria-hidden>/</span><span className="text-muted-foreground font-normal">Product Builder</span></p>
          <p className="text-caption text-muted-foreground">Clínica Aurora · 2026</p>
        </header>

        <div className="mx-auto flex w-full max-w-[1160px] flex-1 flex-col justify-center px-6 py-12 md:px-10 md:py-16">
          <section aria-labelledby="titulo-apresentacao" className="grid items-center gap-8 sm:grid-cols-[1fr_auto] sm:gap-12">
            <div>
              <p className="text-label text-indigo mb-5 font-semibold tracking-[0.12em] uppercase">Desafio Product Builder</p>
              <h1 id="titulo-apresentacao" className="text-[clamp(2.5rem,5vw,4rem)] leading-[1.08] font-semibold tracking-[-0.045em]">Desafio feito por<br /><span className="text-indigo">Samuel Ramos.</span></h1>
              <p className="text-body text-muted-foreground mt-6 max-w-[59ch] leading-relaxed">{APRESENTACAO.sobre}</p>
            </div>
            <div className="border-indigo/15 bg-indigo-soft relative order-first size-24 overflow-hidden rounded-card border sm:order-none sm:size-40 lg:size-44">
              {APRESENTACAO.foto ? <Image src={APRESENTACAO.foto} alt="Samuel Ramos" fill sizes="(min-width: 1024px) 176px, (min-width: 640px) 160px, 96px" loading="eager" className="object-cover object-[50%_18%]" />
                : <span aria-label="Samuel Ramos" className="text-indigo flex size-full items-center justify-center text-3xl font-semibold tracking-[-0.05em] sm:text-5xl">SR</span>}
            </div>
          </section>

          <nav aria-label="Explore o desafio" className="mt-12 grid gap-4 md:mt-14 md:grid-cols-3">
            <Link href="/login" className="aurora-destaque focus-visible:ring-ring group flex min-h-[220px] flex-col justify-between gap-8 rounded-card border border-indigo p-6 text-white outline-none transition-colors hover:bg-indigo-forte focus-visible:ring-3 focus-visible:ring-offset-4">
              <div className="flex items-center justify-between"><span className="flex size-11 items-center justify-center rounded-bloco border border-white/15 bg-white/10"><LayoutDashboard className="size-5" aria-hidden /></span><ArrowRight className="size-5 transition-transform motion-safe:group-hover:translate-x-1" aria-hidden /></div>
              <div><h2 className="text-heading-3">Acessar painel</h2><p className="text-body-sm mt-2 leading-relaxed text-white/80">Explore a solução e acompanhe os números da Clínica Aurora.</p></div>
            </Link>

            <a href={APRESENTACAO.github} target="_blank" rel="noopener noreferrer" aria-label="Código no GitHub (abre em nova aba)" className="focus-visible:ring-ring hover:border-indigo/30 hover:bg-surface-2/60 group flex min-h-[220px] flex-col justify-between gap-8 rounded-card border p-6 outline-none transition-colors focus-visible:ring-3 focus-visible:ring-offset-4">
              <div className="flex items-center justify-between"><span className="text-indigo bg-indigo-soft flex size-11 items-center justify-center rounded-bloco"><Code2 className="size-5" aria-hidden /></span><ArrowUpRight className="text-muted-foreground group-hover:text-indigo size-5" aria-hidden /></div>
              <div><h2 className="text-heading-3">Código no GitHub</h2><p className="text-body-sm text-muted-foreground mt-2 leading-relaxed">Veja a implementação, a estrutura e as decisões do projeto.</p></div>
            </a>

            <a href={APRESENTACAO.figma} target="_blank" rel="noopener noreferrer" aria-label="Design no Figma (abre em nova aba)" className="focus-visible:ring-ring hover:border-indigo/30 hover:bg-surface-2/60 group flex min-h-[220px] flex-col justify-between gap-8 rounded-card border p-6 outline-none transition-colors focus-visible:ring-3 focus-visible:ring-offset-4">
              <div className="flex items-center justify-between"><span className="text-indigo bg-indigo-soft flex size-11 items-center justify-center rounded-bloco"><PenTool className="size-5" aria-hidden /></span><ArrowUpRight className="text-muted-foreground group-hover:text-indigo size-5" aria-hidden /></div>
              <div><h2 className="text-heading-3">Design no Figma</h2><p className="text-body-sm text-muted-foreground mt-2 leading-relaxed">Conheça o visual e a organização do design da solução.</p></div>
            </a>
          </nav>
        </div>

        <footer className="mx-auto w-full max-w-[1160px] px-6 py-6 md:px-10"><p className="text-caption text-muted-foreground border-t pt-5">Produto, design e desenvolvimento em uma experiência de gestão.</p></footer>
      </div>
    </main>
  );
}
