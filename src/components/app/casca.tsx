"use client";

/**
 * A casca do app.
 *
 * Moldura em vez de página: o app inteiro é recuado 8px do fundo, e a
 * barra lateral e o painel de conteúdo são duas superfícies separadas,
 * cada uma com sua borda e seu raio. O que rola é o painel, não a janela,
 * então a barra superior fica sempre no lugar sem truque de sticky.
 *
 * O item ativo do menu não é uma pílula cheia: é um fundo de 5% com o
 * texto mais forte e só o ícone na cor da marca. Marca sem gritar.
 *
 * A preferência de largura é lida no servidor por cookie; localStorage legado é migrado.
 */
import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LogOut,
  ArrowLeft,
  LayoutGrid,
  PanelLeft,
  Receipt,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { estiloBotao } from "@/components/ds/primitivos";

import { useMenu } from "@/lib/use-menu";
import { sairDaDemonstracao } from "@/app/acoes-acesso";
import { CarregamentoInicial } from "./esqueletos";
import { TransicaoTela } from "./transicao-tela";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

interface Item {
  href: string;
  rotulo: string;
  icone: React.ComponentType<{ className?: string }>;
  contador?: number;
  inativo?: boolean;
}

interface Secao {
  titulo: string;
  itens: Item[];
}

export function Casca({
  children,
  cobrancasAbertas,
  menuInicial,
  possuiCookieMenu,
}: {
  children: React.ReactNode;
  cobrancasAbertas: number;
  menuInicial: boolean;
  possuiCookieMenu: boolean;
}) {
  const { aberta, pronto: montado, alternar } = useMenu(menuInicial, possuiCookieMenu);
  const [saindo, iniciarSaida] = React.useTransition();
  const caminho = usePathname();
  const titulo = caminho.startsWith("/cobrancas") ? "Cobranças" : caminho.startsWith("/design-system") ? "Design system" : "Visão geral";

  const secoes: Secao[] = [
    {
      titulo: "Clínica",
      itens: [
        { href: "/painel", rotulo: "Visão geral", icone: LayoutGrid },
        {
          href: "/cobrancas",
          rotulo: "Cobranças",
          icone: Receipt,
          contador: cobrancasAbertas,
        },
      ],
    },
  ];

  if (!possuiCookieMenu && !montado) return <CarregamentoInicial />;

  return (
    <div className="bg-canvas flex h-dvh min-h-0 w-full gap-2 p-2">
      {/* ---------------- barra lateral ---------------- */}
      <nav
        aria-label="Navegação principal"
        data-state={aberta ? "aberta" : "recolhida"}
        className={cn(
          "aurora-sidebar bg-sidebar text-sidebar-foreground rounded-painel flex shrink-0 flex-col overflow-hidden border",
          montado && "transition-[width] duration-200 ease-standard",
          aberta ? "w-60" : "w-16",
        )}
      >
        {/* Logo completa no menu aberto; símbolo no menu recolhido. */}
        <div
          className={cn(
            "flex shrink-0 items-center justify-center px-3",
            aberta ? "h-32" : "h-14 px-0",
          )}
        >
          <Link
            href="/painel"
            aria-label="Aurora — Visão geral"
            className="focus-visible:ring-sidebar-ring inline-flex items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-offset-4 focus-visible:ring-offset-sidebar"
          >
            <Image
              src={aberta ? "/brand/logo-aurora-branca.png" : "/brand/simbolo-aurora-branco.png"}
              alt="Aurora Clínica de Estética"
              width={1254}
              height={1254}
              sizes={aberta ? "96px" : "32px"}
              loading="eager"
              className={cn("h-auto object-contain", aberta ? "w-24" : "w-8")}
            />
          </Link>
        </div>
        <div className={cn("min-h-0 flex-1 overflow-y-auto pt-2 pb-3", aberta ? "px-3" : "px-2")}>
          {secoes.map((secao) => (
            <div key={secao.titulo} className="mb-4">
              {aberta ? (
                <p className="text-caption text-sidebar-foreground mb-3 px-2 font-medium tracking-[0.06em] uppercase">
                  {secao.titulo}
                </p>
              ) : (
                <div className="bg-border mx-auto mb-2 h-px w-6" aria-hidden />
              )}

              <ul className="flex flex-col gap-2">
                {secao.itens.map((item) => {
                  const ativo = caminho === item.href || caminho.startsWith(`${item.href}/`);
                  const Icone = item.icone;

                  const classes = cn(
                    "text-body ease-standard focus-visible:ring-ring/22 relative flex w-full items-center gap-2.5 overflow-hidden rounded-md outline-none transition-colors duration-150 focus-visible:ring-3",
                    aberta ? "h-10 p-2" : "size-10 justify-center p-[11px]",
                    ativo
                      ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                      : "text-sidebar-foreground hover:bg-white/10 hover:text-white",
                    item.inativo && "pointer-events-none opacity-40",
                  );

                  const conteudo = (
                    <>
                      <Icone
                        className={cn(
                          "size-4.5 shrink-0",
                          ativo && "text-indigo",
                        )}
                        aria-hidden
                      />
                      {aberta && <span className="truncate">{item.rotulo}</span>}
                      {aberta && item.contador ? (
                        <span
                          data-numero
                          className="text-label bg-surface-3 text-muted-foreground ml-auto min-w-6 rounded-full px-1.5 py-0.5 text-center font-medium"
                        >
                          {item.contador}
                        </span>
                      ) : null}

                    </>
                  );

                  const corpo = item.inativo ? (
                    <span className={classes} aria-disabled>
                      {conteudo}
                    </span>
                  ) : (
                    <Link
                      href={item.href}
                      className={classes}
                      aria-label={item.rotulo}
                      aria-current={ativo ? "page" : undefined}
                    >
                      {conteudo}
                    </Link>
                  );

                  return (
                    <li key={item.href}>
                      {aberta ? (
                        corpo
                      ) : (
                        <Tooltip>
                          <TooltipTrigger asChild>{corpo}</TooltipTrigger>
                          <TooltipContent side="right">
                            {item.rotulo}
                            {item.contador ? ` · ${item.contador}` : ""}
                          </TooltipContent>
                        </Tooltip>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="shrink-0 border-t border-white/20 p-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button type="button" aria-label="Menu de Dra. Helena" className={cn("focus-visible:ring-sidebar-ring flex w-full items-center gap-2.5 rounded-md p-1 text-left outline-none hover:bg-white/10 focus-visible:ring-2", !aberta && "justify-center")}>
                <Image src="/brand/helena.jpg" alt="" width={32} height={32} sizes="32px" loading="eager" className="size-8 shrink-0 rounded-md border border-white/20 object-cover object-[50%_28%]" />
                {aberta && <div className="min-w-0 leading-tight"><p className="text-body-sm truncate font-medium">Dra. Helena</p><p className="text-caption text-sidebar-foreground truncate">Clínica Aurora</p></div>}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="right" align="end" className="min-w-52 rounded-bloco">
              <DropdownMenuLabel>Dra. Helena<span className="text-caption text-muted-foreground block font-normal">Clínica Aurora</span></DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem disabled={saindo} onSelect={() => iniciarSaida(async () => { await sairDaDemonstracao(); })}><LogOut aria-hidden />{saindo ? "Saindo…" : "Sair da conta"}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </nav>

      {/* ---------------- painel de conteúdo ---------------- */}
      <section className="bg-card rounded-painel flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden border">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3 md:px-4">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={alternar}
                aria-expanded={aberta}
                aria-label={aberta ? "Recolher menu" : "Expandir menu"}
                className="text-muted-foreground hover:bg-surface-hover hover:text-foreground focus-visible:ring-ring/22 focus-visible:border-ring ease-standard inline-flex size-10 items-center justify-center rounded-md border border-transparent transition-colors duration-150 outline-none focus-visible:ring-3"
              >
                <PanelLeft className="size-4.5" aria-hidden />
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              {aberta ? "Recolher menu" : "Expandir menu"}
            </TooltipContent>
          </Tooltip>

          <p className="text-body-sm font-semibold">{titulo}</p>
        </header>

        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto pb-20">
          <TransicaoTela key={caminho} caminho={caminho}>{children}</TransicaoTela>
        </main>
      </section>
      <Link
        href="/"
        aria-label="Voltar à apresentação do desafio"
        className={cn(estiloBotao("contorno"), "bg-card fixed right-6 bottom-16 z-40 gap-2 shadow-md")}
      >
        <ArrowLeft className="size-4" aria-hidden />
        Voltar à apresentação
      </Link>
    </div>
  );
}
