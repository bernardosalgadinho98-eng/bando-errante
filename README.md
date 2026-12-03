# Bando Errante

RPG para celular, visto de cima: o bando luta sozinho enquanto você explora.
Recrute 20 heróis, junte itens, compre elixires, acenda fogueiras e derrote os 7 chefes.

## Jogar e instalar

- **Pelo navegador (qualquer celular):** abra
  https://bernardosalgadinho98-eng.github.io/bando-errante/
  No Chrome do Android, toque em ⋮ e depois em **Adicionar à tela inicial** (ou **Instalar app**).
  No iPhone (Safari), toque em Compartilhar e depois em **Adicionar à Tela de Início**.
- **APK para Android:** baixe o `BandoErrante.apk` em **Releases**, na versão "Bando Errante para Android".
  O Android vai pedir para permitir instalar apps de fontes desconhecidas.

## O que tem no jogo

- **Campanha:** 8 capítulos e 40 fases, cada uma com objetivo, vitória ou derrota e até 3 estrelas; cada capítulo termina com um chefe e um final de história
- **Modos para depois de zerar:** Arena de Sobrevivência (ondas sem fim), Torre Infinita (andares cada vez mais difíceis), Desafio Diário (regras novas todo dia) e Desafio dos Chefes (os 8 chefes seguidos)
- **24 heróis** (bando de até 7), recrutados no mapa ou na Taverna
- **10 pets** com bônus, ataques e níveis, chocados em ovos
- **10 skins** para o Andarilho, algumas com rastro brilhante
- **Inimigos variados:** atiradores, explosivos, curandeiros, fantasmas, golens, olhos voadores, Elites, Capitães, chefes que enfurecem e o Goblin Dourado
- **13 mapas:** 8 da campanha e 5 de modos (Coliseu, Cripta, Floresta Encantada, Vulcão)
- Itens com raridades e ferreiro, loja de melhorias e elixires, combos, conquistas, recompensa diária, música e cópia de segurança do progresso
- **Loja Premium** com pacotes e gemas por dinheiro real (Pix e cartão via Mercado Pago). Para ativar, siga `servidor/LEIA-ME.md`

## Arquivos

- `index.html`: o jogo inteiro
- `manifest.json` e `sw.js`: permitem instalar e jogar sem internet
- `.github/workflows/apk.yml`: gera o APK automaticamente a cada atualização
- `servidor/`: servidor de pagamentos (Cloudflare Worker + Mercado Pago) e o guia para ativar
