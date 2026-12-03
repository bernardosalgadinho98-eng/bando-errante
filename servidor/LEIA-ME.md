# Ativar as compras com dinheiro real (Mercado Pago)

A loja Premium do jogo já está pronta. Para ela cobrar de verdade (Pix e cartão), falta ligar um pequeno servidor gratuito ao seu Mercado Pago. Leva uns 20 minutos e só precisa ser feito uma vez.

Como funciona: o jogador toca no pacote, o jogo abre a página de pagamento do Mercado Pago, e, quando o pagamento é aprovado, o servidor avisa o jogo e os itens chegam sozinhos. O dinheiro cai na sua conta do Mercado Pago.

---

## Parte 1: pegar a chave do Mercado Pago

1. Entre em **mercadopago.com.br** com uma conta de **vendedor**. Pode usar a conta da sua empresa (CNPJ).
2. Abra **mercadopago.com.br/developers/panel/app** e toque em **Criar aplicação**.
   - Nome: `Bando Errante`
   - Tipo de solução: **Pagamentos online**
   - Produto: **Checkout Pro**
3. Dentro da aplicação, abra **Credenciais de produção** e copie o **Access Token** (começa com `APP_USR-`).
   - Guarde esse código com cuidado: ele dá acesso à sua conta. Não mande para ninguém e não cole no jogo.

## Parte 2: criar o servidor (Cloudflare, grátis)

1. Crie uma conta em **dash.cloudflare.com** (é grátis).
2. No menu da esquerda, abra **Workers e Pages** e toque em **Criar** → **Criar Worker**.
3. Dê o nome `bando-pagamentos` e toque em **Implantar**.
4. Toque em **Editar código**. Apague tudo o que aparecer e cole o conteúdo do arquivo **worker.js** (que está nesta mesma pasta do GitHub). Toque em **Implantar**.

## Parte 3: guardar os pedidos (KV)

1. No menu da esquerda, abra **Armazenamento e bancos de dados** → **KV** → **Criar namespace**. Dê o nome `PEDIDOS`.
2. Volte ao Worker `bando-pagamentos` → **Configurações** → **Vinculações** → **Adicionar** → **Namespace KV**.
   - Nome da variável: `PEDIDOS`
   - Namespace: `PEDIDOS`

## Parte 4: colocar a chave e o endereço do jogo

No Worker `bando-pagamentos` → **Configurações** → **Variáveis e segredos** → **Adicionar**:

1. Tipo **Segredo**, nome `MP_TOKEN`, valor: o Access Token que você copiou na Parte 1.
2. Tipo **Texto**, nome `GAME_URL`, valor: `https://bernardosalgadinho98-eng.github.io/bando-errante/`

Toque em **Implantar** de novo.

## Parte 5: ligar no jogo

1. No topo da página do Worker aparece o endereço dele, parecido com `https://bando-pagamentos.SEU-NOME.workers.dev`.
2. Mande esse endereço para o Claude, que coloca no jogo e publica a atualização.
   - Quem preferir fazer sozinho: no arquivo `index.html`, procure `const PAY_URL='';` e coloque o endereço entre as aspas.

## Testar

Faça uma compra do pacote mais barato (R$ 4,90) com Pix. Depois de pagar, volte ao jogo: em até 15 segundos aparece "COMPRA CONFIRMADA!". Na loja Premium também há o botão **VERIFICAR** para conferir na hora.

## Bom saber

- O Mercado Pago cobra uma taxa por venda. Confira o valor atual no site deles.
- Se um dia publicar o jogo na Google Play, a loja do Google exige o sistema de pagamento dela para itens dentro do app, e essa parte precisará mudar.
- Os preços ficam no arquivo `worker.js` (lista `PACOTES`) e no `index.html` (lista `PACKS`). Se mudar um, mude o outro igual.
