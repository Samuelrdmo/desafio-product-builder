# Clínica Aurora — Desafio Product Builder

Duas telas para a Dra. Helena: uma que explica o mês em um minuto, outra que
resolve o maior problema que os dados mostram.

**Hoje, para todos os efeitos, é sexta, 11/12/2026.**

- **Apresentação do desafio** (`/`) — Samuel Ramos, com acessos ao painel, GitHub e Figma
- **Login fictício** (`/login`) — entrada com o perfil da Dra. Helena
- **Tela 1 — Visão geral** (`/painel`)
- **Tela 2 — Cobranças** (`/cobrancas`)
- **Design system** (`/design-system`) — tokens, regras e componentes

---

## O problema que escolhi

Os dados mostram dois vazamentos praticamente do mesmo tamanho no trimestre —
R$ 71 de diferença entre eles:

| | Valor | O que é |
|---|---|---|
| **Atendido e não pago** | **R$ 64.107** | 42 atendimentos de 34 pacientes que já foram feitos e nunca foram pagos |
| Agenda perdida | R$ 64.178 | 61 faltas |

Escolhi o primeiro, e a Tela 2 existe para ele. Três motivos:

1. **É dinheiro já trabalhado.** A cadeira foi ocupada, o produto foi aplicado,
   o custo já saiu. Só o pagamento não entrou.
2. **É recuperável hoje à noite.** As faltas exigem mudar confirmação, cobrar
   sinal, criar política — semanas de processo. As cobranças exigem uma
   mensagem.
3. **É 18% de tudo que a clínica faturou no trimestre** (R$ 354.218). Não é
   detalhe.

A Tela 1 mostra os dois lado a lado e diz, em texto, por que um vem antes do
outro. Não escondi a falta: ela está lá, dimensionada, marcada como "fica para
depois do dinheiro que já é seu".

### Sobre a pergunta da Helena

Ela sente que novembro foi mais fraco e não sabe por quê. Os dados dizem que o
mês não ficou mais barato — ficou mais vazio:

| | Outubro | Novembro | |
|---|---|---|---|
| Consultas | 253 | 215 | **−15%** |
| Faturamento | R$ 153.911 | R$ 143.914 | −6,5% |
| Ticket médio | R$ 1.269 | R$ 1.343 | **+5,8%** |
| Faltas | 27 | 25 | −7,4% |

O faturamento caiu menos que a agenda porque o ticket segurou. O problema é
quantas pessoas entram — e a queda tem endereço: **indicação (−22) e tráfego
pago (−14)** somam 36 das 38 consultas que sumiram. Instagram ficou
praticamente igual. A Tela 1 diz isso em uma frase e sustenta com esses três
números.

Ticket médio aqui exclui Avaliação e Retorno, que são gratuitos: eles ocupam
agenda, não faturam, e diluiriam a conta.

**O topo da tela tem três números, não seis.** Faturamento, consultas e
atendido-e-não-pago. Ticket médio e faltas são métricas de análise: dizem
muito depois que você já sabe onde olhar, e quase nada no primeiro segundo.
Elas aparecem no resumo, não no painel.

**A análise aparece logo depois dos indicadores**, antes dos gráficos.
O resumo mostra uma conclusão curta sobre novembro comparado a outubro,
duas variações e a prioridade de cobrança. O conteúdo de `analiseAutomatica()`
é calculado com os dados do desafio, sem uma chamada a um modelo em tempo real.

“Nova análise” abre a escolha de tipo e período. O exemplo funcional é a
comparação de novembro com outubro de 2026. Trimestral, anual e outros períodos
mostram apenas o fluxo de configuração, com geração desabilitada nesta prévia.
O painel traz diretamente a análise e a sugestão de ação, sem chat.
O seletor de mês atualiza os indicadores e a receita por procedimento juntos.
A série semanal continua mostrando o trimestre, com esse período explícito.
Dezembro aparece como parcial até 11/12, sem compará-lo percentualmente com um
mês fechado. O exemplo da Aurora IA permanece o comparativo entre os dois meses fechados.

---

## Decisões de produto da Tela 2

A tela mostra uma rotina automática já em andamento, sem controles gerais de
ativar, pausar, configurar ou avançar ciclos. Os cartões resumem o saldo e as
faixas de atraso; a tabela mostra o acompanhamento de cada paciente, sem um
bloco de automação adicional.

1. **Uma mensagem por paciente**, reunindo os atendimentos e o total devido.
2. **Demonstração pronta ao abrir.** Uma primeira tentativa fictícia é preparada
   quando ainda não há histórico local. Recarregar não duplica mensagens. Não há
   integração com WhatsApp, envios reais ou tarefas executadas em segundo plano.
3. **Próxima ação explícita.** O badge “Aguardando resposta · 1/3” reúne situação
   e tentativas. O ícone de olho, com rótulo “Ver status”, abre o histórico.
   Pagos permanecem na lista: verde para pago, âmbar para aguardando e vermelho
   para em aberto ou revisão.
4. **Cancelamento dentro do paciente.** “Cancelar cobrança” interrompe as
   próximas mensagens sem apagar histórico ou saldo. A linha fica “Cancelada”,
   com “Sem novos envios”, preservando o valor em aberto.
   É possível desfazer ou retomar dentro do próprio status.
5. **Pagamento encerra as tentativas.** A baixa é manual e pode ser desfeita;
   a simulação nunca cria um pagamento nem infla o valor recuperado.
6. **Revisão manual após as tentativas**, sem negativação automática. A cadência
   do exemplo é de três dias e até três tentativas, mostradas na linha do tempo.
7. **Ordem declarada e trocável:** revisão manual primeiro, seguida de valor ×
   tempo; também é possível ordenar por mais antigo ou maior valor.

Pagamentos e acompanhamento são persistidos separadamente em `localStorage`.
A nova visualização preserva os pagamentos e históricos já registrados. Pausas
individuais antigas são tratadas como cancelamentos, sem retomar mensagens.
Em produção, agendamento, integração de mensagens e confirmação de pagamento
exigiriam serviços no servidor. Nesta entrega, todo o fluxo é demonstrativo.

---

## O visual

Painel de trabalho, não peça gráfica. Fundo claro levemente frio, cartões
brancos com borda de 1px e sombra curta, raio de 14px — bordas pouco
arredondadas, de propósito. A tela inteira roda em cima de três regras:

**1. Uma primária só.** Verde Aurora marca o que é ação e o que é o dado principal.
Em cada bloco de indicadores, exatamente um cartão vem preenchido de verde Aurora:
o número que responde à pergunta daquela tela. Se tudo é colorido, nada é
importante.

**2. Cor de dado tem significado fixo.** Nunca é escolha estética.

| Cor | Significado |
|---|---|
| verde Aurora | o agora, o dado principal, toda ação |
| verde | dinheiro que entrou, item resolvido |
| âmbar | atrasando, ainda recuperável |
| rosa | perdido, vencido, o que exige ação |

**3. Contraste de escala, não de peso.** Número grande e tabular, rótulo
pequeno e cinza. Nada de negrito disputando com negrito.

Há uma página `/design-system` navegável no app com os tokens, os
primitivos, os gráficos e as regras de interação.

Acessibilidade: alvo de toque de 44px, tabela semântica com `<th scope>` e
`<caption>`, cor nunca é o único sinal (toda faixa de atraso tem rótulo em
texto), foco visível, `prefers-reduced-motion` respeitado, barra lateral com
`aria-expanded` e tooltip quando recolhida, modal com foco preso e Esc.

---

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind v4 · shadcn/ui (base Radix) ·
lucide · sonner.

Os gráficos são feitos à mão, com divs e SVG. Nenhuma biblioteca de gráfico
entrega a barra que filtra a lista ao ser clicada sem briga, e as formas aqui
não justificam 40 kB de dependência.

```bash
npm install
npm run dev
```

---

## Sobre os dados

`src/data/dados.json` é o arquivo do desafio, usado como veio: 706 consultas
de 01/10 a 31/12/2026, 178 pacientes, três profissionais. Não editei nenhum
registro.

Duas convenções que o app assume, e que valem dizer em voz alta:

- **Faturamento = realizada E paga**, como o brief define. Realizada e não
  paga é exatamente o furo da Tela 2.
- **O campo derivado `telefone` é fictício**, calculado a partir da ficha em
  `src/lib/dados.ts` e mantido por compatibilidade com o protótipo inicial.
  A rotina atual não usa esse número para enviar mensagens ou abrir o WhatsApp.
- A base enviada novamente foi conferida registro a registro: as 706 consultas
  são idênticas às de `src/data/dados.json`. Pagamentos marcados na demonstração
  são uma camada local e não alteram o arquivo original.

Toda agregação mora em `src/lib/dados.ts`. Nenhum componente calcula nada:
só esse arquivo conhece o formato bruto.

---

## Como a IA entrou

Usei o Claude Code do começo ao fim, mas o trabalho foi dirigido, não
delegado:

- **Análise primeiro, código depois.** Antes de escrever qualquer linha, pedi
  uma leitura UX de um protótipo anterior meu dessa mesma tela, como se fosse
  um sênior revisando. Os oito problemas que saíram dali (ausência do estado
  "já cobrei", lista por atendimento em vez de por paciente, `wa.me` sem
  número, seleção automática levando ao envio errado) viraram a especificação
  da Tela 2. A maior parte do valor do projeto está nessa conversa, não na
  geração de código.
- **Rejeitei a primeira solução óbvia.** Minha ideia inicial para a Tela 2 era
  um assistente de IA com chat. Discutindo, ficou claro que ela duplicaria a
  Tela 1 (diagnóstico de mês) e entregaria conselho onde o brief pede ação
  — além de terceirizar justamente a parte que o desafio quer avaliar: achar
  o problema. Mantive o diagnóstico em texto no topo da Tela 1 e joguei o chat
  fora.
- **Refiz o visual duas vezes.** A primeira passada ficou densa e sem respiro.
  A segunda ainda estava decorativa demais para um painel de gestão: joguei
  fora o sistema pastel inteiro e refiz do zero no formato de um painel de
  SaaS — fundo claro frio, cartões brancos, bordas pouco arredondadas, uma
  primária só, e um cartão de destaque por bloco. O painel de mensagens da
  Tela 2 virou modal nessa mesma passada.
- **Verificação no navegador.** Cada tela foi aberta, clicada e corrigida —
  foi assim que apareceram o seletor abrindo em dezembro (mês pela metade,
  anunciando uma queda que não existe) e a mensagem dizendo "Oi, Paciente"
  por causa do nome anonimizado.
- **Reescrevi o diagnóstico quando os dados chegaram.** Comecei com uma base
  provisória e a hipótese de que novembro tinha caído por ticket. Com o
  `dados.json` real, a conta disse o contrário: o ticket subiu e a agenda
  encolheu. A frase de abertura da Tela 1 foi refeita para o que os números
  dizem, não para o que a narrativa pedia.

---

Personagem, clínica e dados são fictícios.

### Padrão dos controles

`src/components/ds/controles.ts` centraliza alturas e foco. Busca, selects,
botões e botões de ícone usam 40px por padrão (compacto 32px, amplo 44px).
Ações na mesma linha usam o mesmo tamanho. A página `/design-system` mostra
busca, ordenação, “Mostrar pagos”, “Cobrar” e pagamento lado a lado.

### Identidade visual

Verde Aurora `#6A9F99`, verde profundo `#2F4F4A`, areia `#F7F7F4`
e bege `#D9CEC1`. As ações usam uma variação mais escura do verde para
preservar o contraste com o texto claro. Nunito Sans nos títulos, valores, textos e controles, hospedada pelo próprio Next.js. Raios, espaçamentos e alturas permanecem os mesmos.


### Acesso e carregamento da apresentação

`/login` apresenta o perfil fictício da Dra. Helena, com e-mail
`helena@clinicaaurora.com.br` e senha `aurora123` já preenchidos. A entrada cria
um cookie de sessão de demonstração. Não é autenticação de produção, e nenhuma
senha é persistida. “Sair da conta” fica no menu da foto na barra lateral e
preserva pagamentos e histórico. As telas retornam ao login sem a sessão fictícia.

O cabeçalho mostra o nome da tela; notificações e perfil duplicado foram
removidos do topo. O menu salva a largura em cookie para que o HTML do servidor
já corresponda ao estado aberto ou recolhido. A preferência antiga de
`localStorage` é migrada sem exibir a mudança de largura durante a hidratação.

Cada entrada em uma tela mostra um skeleton por cerca de um segundo. Na busca
de cobranças, apenas as linhas da tabela recebem skeleton enquanto o termo
é aplicado, também após um segundo. Digitar novamente cancela o temporizador
anterior, evitando resultados antigos. As animações respeitam movimento reduzido.

A foto usada para representar Helena é de **Beatriz Cattel**, gratuita sob a
[Licença Unsplash](https://unsplash.com/license):
[foto original](https://unsplash.com/photos/a-smiling-woman-with-long-brown-hair--UQ85UBIfwo).
O arquivo local é `public/brand/helena.jpg`; a pessoa retratada não é a personagem
fictícia do desafio.


### Apresentação do desafio

A página inicial é pública e reúne uma breve apresentação de Samuel Ramos e
três acessos: painel (via login), repositório no GitHub e arquivo no Figma.
Os links externos abrem em uma nova aba. O texto, os links e a foto do autor
são configurados em `src/lib/apresentacao.ts`. A foto fornecida pelo autor fica em `public/perfil/samuel-ramos.jpg`. Caso não haja foto configurada,
o avatar usa as iniciais SR. Após entrar, o destino é `/painel`; a logo e o
menu do sistema também apontam para essa rota. O login inclui um link de volta
à apresentação.
