import type { Metadata } from "next";
import { Check, TriangleAlert, Wallet } from "lucide-react";
import { BarraProgresso, GraficoBarras, MiniCurva, Rosca } from "@/components/ds/graficos";
import {
  Botao,
  BotaoIcone,
  CabecalhoCartao,
  Cartao,
  CartaoIndicador,
  Etiqueta,
  IconeQuadrado,
  Inicial,
  Numero,
  Rotulo,
  SeloVariacao,
} from "@/components/ds/primitivos";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { brl, brlCurto } from "@/lib/dados";

export const metadata: Metadata = {
  title: "Design system · Clínica Aurora",
};

const CORES = [
  { nome: "canvas", hex: "#F7F7F4", uso: "Fundo do app", classe: "bg-canvas" },
  { nome: "surface", hex: "#FBF9F5", uso: "Cartão", classe: "bg-surface" },
  { nome: "sunken", hex: "#EFEDE6", uso: "Campo, cabeçalho de tabela", classe: "bg-sunken" },
  { nome: "hairline", hex: "Tinta a 9%", uso: "Borda de 1px", classe: "bg-hairline" },
  { nome: "verde-ação", hex: "#416B64", uso: "Primária: ação e dado principal", classe: "bg-indigo" },
  { nome: "verde-profundo", hex: "#2F4F4A", uso: "Hover da primária", classe: "bg-indigo-forte" },
  { nome: "verde-Aurora", hex: "#6A9F99", uso: "Cor principal da marca", classe: "bg-aurora" },
  { nome: "verde-suave", hex: "#E7EEEA", uso: "Fundo de item ativo, ícone", classe: "bg-indigo-soft" },
  { nome: "sucesso", hex: "#35655A", uso: "Entrou, resolvido", classe: "bg-sucesso" },
  { nome: "alerta", hex: "#8D653A", uso: "Atrasando", classe: "bg-alerta" },
  { nome: "perda", hex: "#A7434A", uso: "Perdido, vencido", classe: "bg-perda" },
  { nome: "tinta", hex: "#20352F", uso: "Texto principal", classe: "bg-foreground" },
];

const SEMANAS = [
  { id: "a", rotulo: "05/10", valor: 41200 },
  { id: "b", rotulo: "12/10", valor: 52100 },
  { id: "c", rotulo: "19/10", valor: 38900 },
  { id: "d", rotulo: "26/10", valor: 47400 },
  { id: "e", rotulo: "02/11", valor: 36100 },
  { id: "f", rotulo: "09/11", valor: 43800, destaque: true },
];

export default function DesignSystem() {
  return (
    <div id="conteudo" className="mx-auto w-full max-w-[1240px] px-4 py-6 md:px-6 lg:px-8">
      <header className="mb-6">
        <h1 className="text-heading-1">
          Design system
        </h1>
        <p className="text-muted-foreground mt-1.5 max-w-[66ch] text-sm leading-relaxed">
          Painel de trabalho, não peça gráfica. Fundo areia suave,
          cartões em tons claros com borda de 1px, raio de 12px e badges suaves. Uma cor
          forte só.
        </p>
      </header>

      <div className="flex flex-col gap-4">
        {/* ---------------- princípios ---------------- */}
        <Cartao className="flex flex-col gap-5">
          <CabecalhoCartao
            titulo="Três regras"
            apoio="O que mantém as telas parecidas entre si quando crescerem"
          />
          <ol className="grid gap-4 md:grid-cols-3">
            {[
              {
                n: "01",
                t: "Uma primária só",
                d: "Verde Aurora marca o que é ação e o que é o dado principal. Se tudo é colorido, nada é importante.",
              },
              {
                n: "02",
                t: "Cor de dado tem significado fixo",
                d: "Verde é dinheiro que entrou. Âmbar é atrasando. Rosa é perdido. Nunca são escolha estética.",
              },
              {
                n: "03",
                t: "Contraste de escala, não de peso",
                d: "Número grande e rótulo pequeno e cinza. Nada de negrito disputando com negrito.",
              },
            ].map((r) => (
              <li
                key={r.n}
                className="border-hairline bg-sunken/60 rounded-bloco border p-4"
              >
                <span
                  data-numero
                  className="text-indigo-claro text-[22px] font-bold"
                >
                  {r.n}
                </span>
                <p className="mt-1 text-sm font-semibold">{r.t}</p>
                <p className="text-muted-foreground mt-1 text-[12.5px] leading-snug">
                  {r.d}
                </p>
              </li>
            ))}
          </ol>
        </Cartao>

        {/* ---------------- cor ---------------- */}
        <Cartao className="flex flex-col gap-5">
          <CabecalhoCartao
            titulo="Cor"
            apoio="Doze tokens. Cada acento carrega um significado, não um gosto."
          />
          <ul className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {CORES.map((c) => (
              <li key={c.nome} className="flex flex-col gap-2">
                <div
                  className={`${c.classe} border-hairline h-14 rounded-bloco border`}
                />
                <div>
                  <p className="text-[13px] font-semibold">{c.nome}</p>
                  <p className="text-muted-foreground font-mono text-[11px]">
                    {c.hex}
                  </p>
                  <p className="text-muted-foreground mt-0.5 text-[11.5px] leading-snug">
                    {c.uso}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Cartao>

        {/* ---------------- tipografia + controles ---------------- */}
        <div className="grid gap-4 lg:grid-cols-2">
          <Cartao className="flex flex-col gap-5">
            <CabecalhoCartao
              titulo="Tipografia"
              apoio="Nunito Sans em todo o sistema: títulos, valores, textos e controles. Formas arredondadas e números alinhados."
            />
            <div className="flex flex-col gap-4">
              <div>
                <Rotulo>numero-xl · 32px</Rotulo>
                <Numero tamanho="xl">{brl(64107)}</Numero>
              </div>
              <div>
                <Rotulo>numero-lg · 24px — o padrão do cartão</Rotulo>
                <Numero tamanho="lg">{brl(162029)}</Numero>
              </div>
              <div>
                <Rotulo>numero-md · 18px</Rotulo>
                <Numero tamanho="md">{brl(914)}</Numero>
              </div>
              <div>
                <Rotulo>corpo · 14px</Rotulo>
                <p className="text-sm leading-relaxed">
                  A tela fala em frases, não em siglas. Todo gráfico vem com
                  uma linha explicando o que ele quer dizer.
                </p>
              </div>
            </div>
          </Cartao>

          <Cartao className="flex flex-col gap-5">
            <CabecalhoCartao
              titulo="Controles"
              apoio="Altura padrão de 40px para busca, select, botão e botão de ícone. Raio de 6px e foco compartilhado."
            />

            <div className="flex flex-wrap items-center gap-2">
              <Input aria-label="Exemplo de busca" placeholder="Buscar paciente" className="max-w-[240px]" />
              <Select defaultValue="prioridade">
                <SelectTrigger aria-label="Exemplo de ordenação" className="min-w-[195px]"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="prioridade">Quem cobrar primeiro</SelectItem><SelectItem value="valor">Maior valor</SelectItem></SelectContent>
              </Select>
              <Botao variante="contorno">Mostrar pagos</Botao>
              <Botao>Cobrar</Botao>
              <BotaoIcone tom="sucesso" aria-label="Marcar como pago"><Check /></BotaoIcone>
            </div>
            <p className="text-label text-muted-foreground">A mesma linha usa sempre o mesmo tamanho. Escala: compacto 32px · padrão 40px · amplo 44px.</p>
            <div className="flex flex-wrap gap-2">
              <Botao variante="primario">Primário</Botao>
              <Botao variante="escuro">Escuro</Botao>
              <Botao variante="soft">Soft</Botao>
              <Botao variante="contorno">Contorno</Botao>
              <Botao variante="sucesso">Sucesso</Botao>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <BotaoIcone tom="contorno" aria-label="Exemplo">
                <Wallet />
              </BotaoIcone>
              <BotaoIcone tom="soft" aria-label="Exemplo soft">
                <Wallet />
              </BotaoIcone>
              <BotaoIcone tom="sucesso" aria-label="Exemplo sucesso">
                <Check />
              </BotaoIcone>
              <IconeQuadrado tom="indigo">
                <Wallet />
              </IconeQuadrado>
              <IconeQuadrado tom="alerta">
                <TriangleAlert />
              </IconeQuadrado>
              <Inicial texto="Paciente 036" />
            </div>

            <div className="flex flex-wrap gap-2">
              <Etiqueta tom="neutra">Em aberto</Etiqueta>
              <Etiqueta tom="indigo">Cobrado hoje</Etiqueta>
              <Etiqueta tom="sucesso">
                <Check className="size-3.5" aria-hidden />
                Pago
              </Etiqueta>
              <Etiqueta tom="alerta">31 a 60 dias</Etiqueta>
              <Etiqueta tom="perda">Sem resposta há 9 dias</Etiqueta>
            </div>

            <div className="flex flex-wrap gap-2">
              <SeloVariacao valor={4} />
              <SeloVariacao valor={-14} />
              <SeloVariacao valor={55} subirEhBom={false} />
              <SeloVariacao valor={-25.3} subirEhBom={false} descricao="menos em aberto" />
            </div>
            <p className="text-label text-muted-foreground">A seta indica a direção do número. A cor indica o impacto: reduzir pagamentos em aberto é positivo.</p>

            <div className="space-y-2">
              <Rotulo>BarraProgresso</Rotulo>
              <BarraProgresso fracao={0.62} />
              <BarraProgresso fracao={0.3} cor="var(--alerta)" />
              <BarraProgresso fracao={0.12} cor="var(--perda)" />
            </div>
          </Cartao>
        </div>

        {/* ---------------- indicadores ---------------- */}
        <Cartao className="flex flex-col gap-5">
          <CabecalhoCartao
            titulo="CartaoIndicador"
            apoio="A unidade do topo do painel. Um deles, e só um, vem em destaque."
          />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <CartaoIndicador
              destaque
              icone={<Wallet />}
              rotulo="Faturamento"
              valor={brl(162029)}
              variacao={-14}
              apoio="vs Outubro"
            />
            <CartaoIndicador
              icone={<Wallet />}
              rotulo="Consultas na agenda"
              valor="250"
              variacao={4}
              apoio="205 realizadas"
            />
            <CartaoIndicador
              icone={<Wallet />}
              rotulo="Ticket médio"
              valor={brl(914)}
              variacao={-16}
              apoio="por atendimento realizado"
            />
            <CartaoIndicador
              icone={<TriangleAlert />}
              rotulo="Faltas"
              valor="31"
              variacao={55}
              subirEhBom={false}
              apoio={`${brl(30152)} de agenda perdida`}
            />
          </div>
        </Cartao>

        {/* ---------------- gráficos ---------------- */}
        <div className="grid gap-4 lg:grid-cols-2">
          <Cartao className="flex flex-col gap-6">
            <CabecalhoCartao
              titulo="GraficoBarras"
              apoio="O valor aparece ao passar o mouse. Uma barra pode vir em destaque."
            />
            <GraficoBarras
              barras={SEMANAS}
              formatar={brl}
              formatarEixo={(n) => (n === 0 ? "0" : `${Math.round(n / 1000)}k`)}
              altura={180}
            />
          </Cartao>

          <Cartao className="flex flex-col gap-6">
            <CabecalhoCartao
              titulo="Rosca"
              apoio="Sempre com legenda numérica. Rosca sem número é decoração."
            />
            <Rosca
              fatias={[
                { nome: "Preenchimento labial", valor: 48101, cor: "var(--indigo)" },
                { nome: "Toxina botulínica", valor: 44441, cor: "var(--indigo-claro)" },
                { nome: "Fios de PDO", valor: 21600, cor: "#d9cec1" },
                { nome: "Limpeza de pele", valor: 19222, cor: "var(--alerta)" },
              ]}
              formatar={brl}
              centroValor={brlCurto(133364)}
              centroRotulo="novembro"
            />
          </Cartao>
        </div>

        <Cartao className="grid gap-6 lg:grid-cols-[1fr_240px]">
          <div>
            <CabecalhoCartao
              titulo="Regras de interação"
              apoio="Valem para as duas telas"
              className="mb-4"
            />
            <ul className="text-muted-foreground grid gap-3 text-sm leading-relaxed sm:grid-cols-2">
              <li>
                <strong className="text-foreground font-semibold">
                  Controles proporcionais
                </strong>{" "}
                Controles na mesma linha usam a mesma altura da escala.
              </li>
              <li>
                <strong className="text-foreground font-semibold">
                  O verbo do botão é o que o botão faz.
                </strong>{" "}
                &ldquo;Cobrar&rdquo; abre a mensagem; quem cobra é o WhatsApp.
              </li>
              <li>
                <strong className="text-foreground font-semibold">
                  Escrita em dinheiro tem desfazer
                </strong>{" "}
                por alguns segundos, sempre.
              </li>
              <li>
                <strong className="text-foreground font-semibold">
                  Cor nunca é o único sinal.
                </strong>{" "}
                Toda etiqueta tem texto junto do tom.
              </li>
              <li>
                <strong className="text-foreground font-semibold">
                  Tabela é tabela.
                </strong>{" "}
                <code>&lt;table&gt;</code> com <code>&lt;th&gt;</code>, não grid
                de divs.
              </li>
              <li>
                <strong className="text-foreground font-semibold">
                  Tarefa com fim vai em modal.
                </strong>{" "}
                Painel fixo só para o que se consulta o tempo todo.
              </li>
            </ul>
          </div>

          <div className="border-hairline bg-sunken/60 rounded-bloco border p-4">
            <Rotulo>MiniCurva</Rotulo>
            <Numero tamanho="md" className="mt-1">
              {brl(167470)}
            </Numero>
            <MiniCurva pontos={[12, 30, 24, 52]} />
            <p className="text-muted-foreground text-[12px]">
              Para tendência dentro de cartão pequeno.
            </p>
          </div>
        </Cartao>
      </div>
    </div>
  );
}
