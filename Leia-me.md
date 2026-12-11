# Leia-me — Desafio Product Builder

**Samuel Ramos · Clínica Aurora**

## 1. Entendimento do desafio

Comecei lendo o briefing e entendendo o que precisava ser entregue. Depois, pedi apoio à IA para analisar o desafio e os dados do JSON, identificar problemas e explorar possíveis soluções.

A leitura do JSON apontou dois problemas distintos. Novembro teve 15% menos consultas que outubro, apesar de um ticket médio 5,8% maior. O valor realizado e não pago também diminuiu, de R$ 33.916 para R$ 25.331. Portanto, os dados não sustentavam atribuir o mês mais fraco a um aumento dos pagamentos em aberto.

Separadamente, havia R$ 64.107 em procedimentos realizados e não pagos no trimestre, envolvendo 42 atendimentos de 34 pacientes. Esse valor representava uma oportunidade concreta de recuperação e motivou a escolha da tela de cobranças.

As faltas somam R$ 64.178 no trimestre, praticamente o mesmo valor. Escolhi o não pago por três motivos: é dinheiro já trabalhado, com a cadeira ocupada e o custo já gasto; é recuperável agora, com uma mensagem, enquanto reduzir faltas exige mudar confirmação, cobrar sinal e criar política; e representa 18% de tudo que a clínica faturou no trimestre. A Tela 1 mostra os dois lado a lado, sem esconder a falta.

## 2. Escolha da solução

Decidi trabalhar em duas frentes: um dashboard para entender o desempenho e a queda no volume de consultas, e uma tela de cobranças para atuar na recuperação dos pagamentos em aberto.

No dashboard, trouxe uma análise com diagnóstico e sugestão de ação, elaborada com apoio da IA. A proposta permite comparar períodos; no protótipo, o exemplo é novembro contra outubro. Para as cobranças, propus um acompanhamento automático por WhatsApp, simulado na entrega do desafio.

## 3. Referências e direção visual

Pesquisei referências de dashboards no Pinterest, Dribbble e Behance, além de paletas de cores. Com esse material, usei o ChatGPT para estruturar um design system e organizar a descrição de como o sistema deveria funcionar.

## 4. Desenvolvimento e ajustes

Levei essa direção para o Claude, que gerou a primeira versão das telas. A partir dela, revisei o resultado e refinei layout, espaçamentos, hierarquia, textos e interações para deixar a experiência mais clara e consistente.

## 5. Organização no Figma

Depois dos ajustes, usei o Claude com o MCP do Figma para replicar as telas e organizar o design em componentes e tokens, mantendo a mesma identidade visual do sistema.

A IA foi uma ferramenta de apoio ao longo do processo: ajudou na análise, na estruturação e na execução, enquanto eu conduzi as escolhas e os refinamentos da solução.
