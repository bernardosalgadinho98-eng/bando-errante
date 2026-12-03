// Servidor de pagamentos do Bando Errante (Cloudflare Workers + Mercado Pago).
// Ele cria o link de pagamento (Pix ou cartão) e confirma para o jogo quando o pagamento foi aprovado.
//
// Configuração no painel da Cloudflare (veja LEIA-ME.md):
//   - Segredo MP_TOKEN: o "Access Token" de produção do Mercado Pago
//   - Variável GAME_URL: endereço do jogo (ex.: https://seu-usuario.github.io/bando-errante/)
//   - Namespace KV chamado PEDIDOS (guarda os pedidos e evita entregar duas vezes)

// Preços ficam AQUI, no servidor, para ninguém conseguir alterar pelo jogo.
const PACOTES = {
  inic:   { titulo: 'Pacote Iniciante',      preco: 7.90 },
  lend:   { titulo: 'Pacote Lendário',       preco: 29.90 },
  abismo: { titulo: 'Pacote do Abismo',      preco: 19.90 },
  vip:    { titulo: 'Passe do Aventureiro (30 dias)', preco: 14.90 },
  g1:     { titulo: '100 Gemas',             preco: 4.90 },
  g2:     { titulo: '220 Gemas',             preco: 9.90 },
  g3:     { titulo: '600 Gemas',             preco: 24.90 },
  g4:     { titulo: '1.300 Gemas',           preco: 49.90 },
  g5:     { titulo: '2.800 Gemas',           preco: 99.90 },
};

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function resposta(dados, status = 200) {
  return new Response(JSON.stringify(dados), { status, headers: { 'Content-Type': 'application/json', ...CORS } });
}

function novoCodigo() {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

async function criarPagamento(req, env) {
  const { pack, pid } = await req.json().catch(() => ({}));
  const p = PACOTES[pack];
  if (!p || !pid || String(pid).length > 64) return resposta({ erro: 'pedido inválido' }, 400);
  const ref = pack + '-' + novoCodigo();
  const corpo = {
    items: [{ id: pack, title: 'Bando Errante: ' + p.titulo, quantity: 1, unit_price: p.preco, currency_id: 'BRL' }],
    external_reference: ref,
    back_urls: { success: env.GAME_URL, pending: env.GAME_URL, failure: env.GAME_URL },
    auto_return: 'approved',
    statement_descriptor: 'BANDOERRANTE',
  };
  const r = await fetch('https://api.mercadopago.com/checkout/preferences', {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ' + env.MP_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo),
  });
  if (!r.ok) return resposta({ erro: 'falha ao criar pagamento' }, 502);
  const j = await r.json();
  await env.PEDIDOS.put(ref, JSON.stringify({ pack, pid, entregue: false, criado: Date.now() }), { expirationTtl: 60 * 60 * 24 * 7 });
  return resposta({ url: j.init_point, ref });
}

async function consultarPagamento(url, env) {
  const ref = url.searchParams.get('ref') || '';
  const pid = url.searchParams.get('pid') || '';
  const salvo = await env.PEDIDOS.get(ref);
  if (!salvo) return resposta({ status: 'desconhecido' }, 404);
  const pedido = JSON.parse(salvo);
  if (pedido.pid !== pid) return resposta({ status: 'desconhecido' }, 403);
  if (pedido.entregue) return resposta({ status: 'approved', pack: pedido.pack });

  const r = await fetch('https://api.mercadopago.com/v1/payments/search?external_reference=' + encodeURIComponent(ref), {
    headers: { 'Authorization': 'Bearer ' + env.MP_TOKEN },
  });
  if (!r.ok) return resposta({ status: 'pending' });
  const j = await r.json();
  const pagamentos = j.results || [];
  if (pagamentos.some(p => p.status === 'approved')) {
    pedido.entregue = true;
    await env.PEDIDOS.put(ref, JSON.stringify(pedido), { expirationTtl: 60 * 60 * 24 * 30 });
    return resposta({ status: 'approved', pack: pedido.pack });
  }
  if (pagamentos.length && pagamentos.every(p => p.status === 'rejected' || p.status === 'cancelled')) return resposta({ status: 'rejected' });
  return resposta({ status: 'pending' });
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const url = new URL(req.url);
    try {
      if (req.method === 'POST' && url.pathname === '/criar') return await criarPagamento(req, env);
      if (req.method === 'GET' && url.pathname === '/status') return await consultarPagamento(url, env);
      return resposta({ ok: true, servico: 'Bando Errante pagamentos' });
    } catch (e) {
      return resposta({ erro: 'erro interno' }, 500);
    }
  },
};
