const { chromium } = require('playwright');
const S = process.argv[2]; const base = 'http://127.0.0.1:8300';
let falhas = 0, total = 0; const ok = (n, c, info) => { total++; if (c) console.log('  ✔ ' + n); else { falhas++; console.log('  ✘ ' + n + '  → ' + JSON.stringify(info).slice(0, 400)); } };
(async () => {
  const b = await chromium.launch(); const erros = [];
  async function entrar(email) {
    const ctx = await b.newContext({ viewport: { width: 1366, height: 860 } }); const p = await ctx.newPage();
    p.on('pageerror', e => erros.push(email + ' JS: ' + e.message));
    await p.goto(base + '/'); await p.waitForTimeout(500);
    await p.locator('input[type=email]').first().fill(email); await p.locator('input[type=password]').first().fill('Senha1234'); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
    p.rest = async (metodo, caminho, corpo) => p.evaluate(async ([metodo, caminho, corpo]) => {
      const r = await fetch('api.php', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-KSAAS': '1' }, body: JSON.stringify({ acao: 'cns.rest', dados: { metodo, caminho, corpo } }) });
      return r.json(); }, [metodo, caminho, corpo || null]);
    p.api = async (acao, dados) => p.evaluate(async ([acao, dados]) => { const r = await fetch('api.php', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-KSAAS': '1' }, body: JSON.stringify({ acao, dados }) }); return r.json(); }, [acao, dados || {}]);
    return p;
  }
  const cida = await entrar('cida@t.test'), olga = await entrar('olga@t.test'), rita = await entrar('rita@t.test'), celio = await entrar('celio@t.test'), lucia = await entrar('lucia@t.test'), teo = await entrar('teo@t.test');
  console.log('Perfis e acesso');
  let r = await cida.api('cns.eu'); ok('Coordenação CNS tem as permissões da v1', r.ok && ['cns.gerir', 'cns.compras', 'cns.conferir'].every(p => r.dados.permissoes.includes(p)), r);
  r = await olga.api('cns.eu'); ok('orientadora vê só as casas do Grupo 8.1', r.ok && r.dados.casas.map(c => c.id).sort().join() === '1,2', r);
  r = await rita.api('cns.eu'); ok('a casa vê só a própria casa', r.ok && r.dados.casas.length === 1 && r.dados.casas[0].id === 1 && r.dados.permissoes.includes('cns.pedir'), r);
  r = await teo.rest('GET', '/cns/resumo'); ok('técnico de manutenção: resumo vazio (como na v1)', r.ok && r.dados.ciclo === null && r.dados.para_mim === 0, r);
  r = await teo.rest('GET', '/cns/pedidos'); ok('técnico de manutenção não vê pedidos', !r.ok && r.codigo === 'SEM_PERMISSAO', r);
  r = await rita.rest('GET', '/cns/produtos?todos=1'); ok('a casa vê só os produtos ativos (sem a lista de gestão)', r.ok && r.dados.produtos.every(p => p.ativo), r);
  r = await cida.rest('POST', '/cns/produtos', { nome: '' }); ok('erro por campo chega igual à v1', !r.ok && r.campos && r.campos.nome, r);

  console.log('Ciclo do pedido (igual à v1)');
  const prazo = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
  r = await cida.rest('POST', '/cns/ciclos', { nome: 'Dezembro/2026', prazo }); ok('Coordenação abre o ciclo', r.ok && r.dados.status === 'aberto', r); const ciclo = r.dados;
  r = await cida.rest('GET', '/cns/produtos'); const prods = r.dados.produtos; const agua = prods.find(p => p.nome === 'Água sanitária').id, papel = prods.find(p => p.nome === 'Papel higiênico').id;
  await cida.rest('PUT', '/cns/produtos/' + agua, { nome: 'Água sanitária', embalagem: 'galão 5 L', unidade: 'galão', categoria: 'limpeza', preco_ref: '10,50', fornecedor: 'Lótus', minimo_central: 2 });
  r = await rita.rest('GET', '/cns/loja?casa_id=1'); ok('a casa abre a loja com preço', r.ok && r.dados.produtos.find(p => p.id === agua).preco_ref == 10.5, r);
  r = await rita.rest('GET', '/cns/loja?casa_id=3'); ok('a casa não abre a loja de outra casa', !r.ok, r);
  r = await rita.rest('PUT', '/cns/loja', { casa_id: 1, itens: [{ produto_id: agua, quantidade: 3 }, { produto_id: papel, quantidade: 1 }] }); ok('a casa monta o carrinho', r.ok && r.dados.pedido, r); const ped = r.dados.pedido;
  r = await rita.rest('POST', `/cns/pedidos/${ped.id}/acoes`, { acao: 'enviar' }); ok('a casa envia o pedido', r.ok && r.dados.status === 'enviado', r);
  r = await lucia.rest('PUT', '/cns/loja', { casa_id: 3, itens: [{ produto_id: agua, quantidade: 1 }] }); const ped3 = r.dados.pedido;
  r = await lucia.rest('POST', `/cns/pedidos/${ped3.id}/acoes`, { acao: 'enviar' }); ok('casa de grupo sem orientadora envia', r.ok, r);
  r = await olga.rest('GET', '/cns/pedidos'); ok('orientadora vê os pedidos do grupo dela (e não o da Vila Bela Vista)', r.ok && r.dados.itens.some(i => i.id === ped.id) && !r.dados.itens.some(i => i.id === ped3.id), r);
  r = await olga.rest('POST', `/cns/pedidos/${ped.id}/acoes`, { acao: 'aprovar', itens: [{ produto_id: agua, quantidade_aprovada: 2 }, { produto_id: papel, quantidade_aprovada: 1 }] });
  ok('orientadora faz a 1ª análise (ajusta 3 → 2)', r.ok && r.dados.status === 'conferido', r);
  r = await cida.rest('POST', `/cns/pedidos/${ped.id}/acoes`, { acao: 'aprovar', itens: [{ produto_id: agua, quantidade_aprovada: 2 }, { produto_id: papel, quantidade_aprovada: 1 }] });
  ok('Coordenação faz a análise final', r.ok && r.dados.status === 'aprovado', r);
  r = await cida.rest('POST', `/cns/pedidos/${ped3.id}/acoes`, { acao: 'aprovar', itens: [{ produto_id: agua, quantidade_aprovada: 1 }] });
  ok('casa sem orientadora: Coordenação faz as duas análises', r.ok && r.dados.status === 'aprovado', r);
  r = await cida.rest('POST', `/cns/ciclos/${ciclo.id}/acoes`, { acao: 'fechar' }); ok('Coordenação fecha o ciclo', r.ok, r);
  r = await cida.rest('GET', `/cns/ciclos/${ciclo.id}/consolidado`); const cons = r.dados;
  ok('consolidado: sugestão = pedido + mínimo − Central', r.ok && cons.produtos.find(p => p.produto_id === agua).sugestao === 5, cons && cons.produtos);
  ok('separação por casa (Jardim Ingás e Vila Bela Vista)', cons.grupos.flatMap(g => g.casas).length === 2, cons.grupos);
  r = await cida.rest('POST', `/cns/ciclos/${ciclo.id}/acoes`, { acao: 'liberar_compras', itens: cons.produtos.map(p => ({ produto_id: p.produto_id, quantidade: p.comprar })) }); ok('Coordenação libera a compra', r.ok, r);
  r = await celio.rest('POST', `/cns/ciclos/${ciclo.id}/acoes`, { acao: 'comprado', valor: '150,00' }); ok('Compras registra a compra', r.ok, r);
  r = await cida.rest('POST', `/cns/ciclos/${ciclo.id}/receber`, { itens: cons.produtos.map(p => ({ produto_id: p.produto_id, quantidade: p.comprar })) }); ok('chegada no DML Central', r.ok, r);
  r = await cida.rest('POST', `/cns/ciclos/${ciclo.id}/acoes`, { acao: 'distribuido' }); ok('entrega às casas', r.ok, r);
  r = await rita.rest('POST', `/cns/pedidos/${ped.id}/acoes`, { acao: 'confirmar_recebimento' }); ok('a casa confirma que recebeu', r.ok && r.dados.status === 'entregue', r);
  r = await rita.rest('GET', '/estoque/locais'); ok('o DML da casa recebeu o material', r.ok && JSON.stringify(r.dados).includes('Jardim'), r);

  console.log('Telas (as mesmas da v1, dentro do sistema novo)');
  for (const [p, rota, arq] of [[cida, 'limpeza', 'c1-painel'], [cida, `limpeza/consolidado/${ciclo.id}/separacao`, 'c2-separacao'], [rita, 'limpeza', 'r1-casa'], [rita, 'limpeza/loja/1', 'r2-loja'], [olga, 'limpeza/pedidos', 'o1-pedidos'], [cida, 'limpeza/estoque', 'c3-estoque'], [cida, 'limpeza/catalogo', 'c4-catalogo']]) {
    await p.goto(base + '/#/' + rota); await p.waitForTimeout(1800); await p.screenshot({ path: `${S}/${arq}.png`, fullPage: true });
  }
  await cida.goto(base + `/#/limpeza/consolidado/${ciclo.id}/separacao`); await cida.waitForTimeout(1500);
  await cida.emulateMedia({ media: 'print' }); await cida.pdf({ path: `${S}/separacao.pdf`, format: 'A4' });
  console.log('ERROS JS:', JSON.stringify(erros));
  console.log(falhas ? `${falhas} DE ${total} FALHARAM` : `TODOS OS ${total} PASSARAM`);
  await b.close();
})();
