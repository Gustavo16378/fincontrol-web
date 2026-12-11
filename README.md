# FinControl — front-end

Interface do FinControl (Tópicos II, UNITINS): Angular 22 com Angular Material.

## Requisitos

| O quê | Versão |
|---|---|
| Node.js | **22.22.3 ou mais novo** (exigência do Angular CLI 22) |
| Back-end | rodando em `http://localhost:8080` (veja o README do `fincontrol-backend`) |
| Keycloak | sobe com `docker compose up -d` no back-end; só o back-end fala com ele |
| SeaweedFS (S3) | sobe junto no `docker compose up -d` do back-end; guarda as imagens dos planos |

## Como subir

```bash
npm ci
npx ng serve
```

Abra <http://localhost:4200>: sem sessão, o app mostra a tela de login. Entre com
`admin@fincontrol.com` / `admin12345`. O admin cai no **Painel** e o cliente (papel `USER`) cai no **Início**.

## Autenticação

O front fala **só com a API**; é o back-end Quarkus que conversa com o Keycloak.

| Tela ou ação | Chamada |
|---|---|
| Entrar (`/login`) | `POST /auth/login` |
| Criar conta (`/registro`) | `POST /auth/registro/simples` ou `/completo` |
| Esqueci minha senha (`/esqueci-senha`) | `POST /auth/esqueci-senha` (o link chega por e-mail) |
| Recuperar a sessão ao abrir e renovar o token | `POST /auth/refresh` |
| Meu perfil (`/perfil`) | `GET /auth/me` |
| Sair | `POST /auth/logout` |

- O **access token** fica só em memória (`AuthService`). O **refresh token** fica num cookie `HttpOnly`
  criado pela API, que o JavaScript não lê.
- `auth/auth.interceptor.ts` envia o token, renova antes de vencer ou no 401 e avisa no 403. A sessão só é
  encerrada quando a renovação responde 401: com a API ou o Keycloak fora do ar, a pessoa continua logada.
- `auth/auth.guards.ts`: `authGuard` (exige login), `userGuard` e `adminGuard` (papéis `USER` e `ADMIN`) e
  `visitanteGuard` (telas de acesso). Os guards melhoram a navegação; quem protege os dados é a API.
- `auth/auth-config.ts` tem a chave `AUTH_HABILITADA` para usar o app sem login.
- Em produção, o front e a API precisam estar no mesmo *site* (o cookie é `SameSite=Strict`).

## Área administrativa (menu "Admin")

| Tela | O que faz |
|---|---|
| Painel | MRR, receita do mês, receita em risco, novos cadastros e conversão; receita, assinantes e evolução por plano (com a fórmula de cada indicador) |
| Usuários | filtros (situação, cadastro incompleto, troca ou cancelamento agendado), exportar CSV, resumo com linha do tempo, encerrar sessões, simular recusa da cobrança, estornar pagamento |
| Cobranças | "a cobrança de ontem rodou?", dias sem a automática, histórico com falhas e recusas em destaque, rodar agora ("cobrar até" uma data) |
| Pagamentos | todos os pagamentos com filtros (período, plano, forma, situação, nome ou e-mail), totais por situação e estorno com motivo |
| Cupons | limite de usos, planos em que o cupom vale e métricas (usos, desconto concedido) |
| Planos | cadastro dos planos, com a imagem do catálogo (miniatura na lista e botão **Ver catálogo**) |
| Categorias Padrão, Parâmetros Fiscais, Faixas IRPF | cadastros do FinControl |
| Base de CEPs | revisão, verificação, revalidação com o ViaCEP, importação CSV, interruptor da consulta externa e log de consultas |
| Auditoria | quem fez o quê e quando, com o "antes e depois" (somente leitura) |

## Área do cliente (menu "Operacional")

Telas do papel `USER`, sempre com os dados do próprio usuário logado.

| Tela | Rota | O que faz |
|---|---|---|
| Início | `/inicio` | seletor de mês; receitas, despesas, saldo e projeção de despesas com os dias restantes; evolução de 6 meses (despesas em colunas, receitas na linha); gastos por categoria com a variação contra o mês anterior; metas do mês no semáforo; últimas transações e atalho **Nova transação** (`GET /meu-painel?mes=`) |
| Transações | `/transacoes` | lançamentos; os gerados por recorrência têm o ícone de recorrência ao lado da descrição |
| Metas | `/metas` | limite de gasto por categoria de despesa e mês, com barra verde (dentro), amarela (a partir de 80%) ou vermelha (estourada); nova, editar, excluir e **Copiar do mês anterior** |
| Recorrências | `/recorrencias` | salário, aluguel e contas fixas lançados todo mês no dia escolhido; **Gerar lançamentos pendentes** cria na hora o que já venceu |
| Simulador IRPF | `/irpf` | renda (ou as receitas do mês), dependentes e outras deduções; mostra o imposto mensal, a alíquota efetiva, a conta passo a passo e a tabela vigente com a faixa aplicada |
| Minha assinatura | `/minha-assinatura` | plano atual (situação, valor, próxima cobrança, cupom), troca agendada com **Desfazer**, uso do plano no mês (transações e metas), módulos liberados, histórico de pagamentos e **Cancelar plano** |
| Catálogo de planos | `/planos/catalogo` | cada plano que não é o atual tem o botão **Assinar** |
| Notificações | `/notificacoes` | lista paginada com o filtro **Só não lidas**; o sino no topo mostra as não lidas |

**Sino de notificações:** fica no topo da área de conteúdo (no celular, no cabeçalho escuro). O número de não
lidas é atualizado a cada 30 segundos e a cada troca de tela; o menu mostra as 5 mais recentes, **Marcar todas
como lidas** e **Ver todas**. Clicar numa notificação marca como lida e abre a tela dela.

**Checkout** (`/assinar/:idPlano`, em 3 passos):

1. **Resumo:** periodicidade mensal ou anual (com a economia do anual), cupom validado na API e a prévia da
   troca calculada pelo back (vale agora ou fica agendada, crédito do plano atual, valor cobrado hoje e próxima
   cobrança).
2. **Pagamento (simulado):** Pix com um QR ilustrativo e código copia e cola, cartão com campos de exemplo
   (botão **Preencher com cartão de teste**) ou boleto com linha digitável ilustrativa. É uma interface de
   ambiente acadêmico: nenhum dado de pagamento sai do navegador, só o `idFormaPagamento` vai para a API, que
   aprova (ou recusa, se o admin ligou a simulação de recusa) a cobrança.
3. **Confirmação:** o resultado da troca e o atalho para **Minha assinatura**.

**Limites do plano:** Recorrências e Simulador IRPF só existem nos planos que liberam esses módulos. Nos outros,
a tela mostra o estado "Recurso do plano ..." (com os planos que liberam, lidos do catálogo) e o botão **Ver
planos**. Passar do limite de transações ou de metas do mês mostra a mensagem da API com a ação **Ver planos**.

## Imagens dos planos e catálogo

Atende ao Trabalho 5 (upload em Object Storage S3): no FinControl, os "produtos" são os **planos**.

- **Catálogo de planos** (menu Operacional, rota `/planos/catalogo`): os planos ativos em cards com a imagem,
  os preços, os limites e os módulos. O plano do usuário aparece com o selo **Seu plano**. O admin abre a mesma
  tela pelo botão **Ver catálogo** da lista de planos.
- **Imagem no formulário do plano** (seção "Imagem do catálogo", só na edição; depois de criar um plano, o app
  já abre a edição dele): escolher, trocar, baixar e remover. Escolher ou remover só deixa a alteração
  **pendente** (com prévia local e opção de desfazer); ela é aplicada ao clicar em **Salvar**, depois dos dados
  do plano. Cancelar descarta. Se os dados forem salvos e a imagem falhar, o formulário avisa e mantém a
  alteração pendente para tentar de novo.
- **Validação:** JPEG, PNG ou WebP, até 2 MB. O front confere tipo e tamanho antes de enviar (feedback
  imediato); o back confere de novo pelo conteúdo do arquivo e é quem decide.
- A imagem é lida direto da API (`GET /planos/{id}/imagem?v=...`, pública): o `<img>` e o link **Baixar**
  (`&download=true`) não passam pelo `HttpClient`. O `?v=` muda a cada envio, então o navegador guarda a
  imagem em cache e busca a nova quando ela é trocada.
- Sem imagem, ou se ela não carregar (armazenamento fora do ar), aparece o marcador "Sem imagem".

O endereço do **cadastro completo de cliente** (Criar conta e formulário do admin) usa o componente
`endereco-cliente`, ligado à base própria de CEPs. O formulário de **contatos** continua com o `CepService`.

## Testes e build

```bash
npx ng test --watch=false
npx ng build
```

## Deploy (Cloudflare Pages)

- Comando de build: `npm run build:pages` (o `ng build` e depois `scripts/aplicar-api-url.mjs`, que troca o
  `http://localhost:8080` dos services por `/api` nos arquivos gerados). Pasta de saída: `dist/hello-world/browser`.
- `functions/api/[[path]].js` é uma Pages Function que repassa `/api/*` para a API (variável `API_ORIGIN` do projeto
  no Pages) e ajusta o `Path` do cookie de sessão para `/api/auth`. Assim front e API ficam no mesmo site, sem CORS, e o
  refresh token em cookie `HttpOnly` + `SameSite=Strict` funciona.
- Variáveis do projeto no Pages: `API_ORIGIN` (endereço da API) e `NODE_VERSION` (o Angular CLI 22 pede Node 22.22.3+;
  o `.node-version` do repositório já indica a versão).
