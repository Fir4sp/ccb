/* CCB v2 — coordenação de manutenção limitada aos próprios grupos (roda depois das fases 1–3; ver rodar_tudo.sh) */
const { chromium } = require('playwright');
const S = process.argv[2]; const base = 'http://127.0.0.1:8300';
let falhas = 0, total = 0; const ok = (n, c, info) => { total++; if (c) console.log('  ✔ ' + n); else { falhas++; console.log('  ✘ ' + n + '  → ' + String(JSON.stringify(info)).slice(0, 400)); } };
(async () => {
  const b = await chromium.launch(); const erros = [];
  async function entrar(email) {
    const ctx = await b.newContext({ viewport: { width: 1366, height: 860 } }); const p = await ctx.newPage();
    p.on('pageerror', e => erros.push(email + ' JS: ' + e.message));
    await p.goto(base + '/'); await p.waitForTimeout(500);
    await p.locator('input[type=email]').first().fill(email); await p.locator('input[type=password]').first().fill('Senha1234'); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
    p.api = async (acao, dados) => p.evaluate(async ([acao, dados]) => { const r = await fetch('api.php', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-KSAAS': '1' }, body: JSON.stringify({ acao, dados }) }); return r.json(); }, [acao, dados || {}]);
    return p;
  }
  const admin = await entrar('admin@t.test'), cora = await entrar('cora@t.test');
  console.log('Cadastro');
  let r = await admin.api('usuarios.salvar', { nome: 'Caio Coordenação 8.2', email: 'caio@t.test', perfil: 'coord', status: 'ativo', senha: 'Senha1234', gruposCoord: [2] });
  ok('administrador cria coordenação só do Grupo 8.2', r.ok && r.dados.gruposCoord.join() === '2', r);
  const caioId = r.ok && r.dados.id;
  r = await cora.api('usuarios.salvar', { id: 2, nome: 'Cora Coordenação', email: 'cora@t.test', perfil: 'coord', status: 'ativo', gruposCoord: [1] });
  r = await admin.api('usuarios.listar', {});
  ok('coordenação não muda os próprios grupos (só o administrador)', r.ok && (r.dados.find(u => u.id === 2) || {}).gruposCoord.length === 0, r.ok && r.dados.find(u => u.id === 2));
  await admin.evaluate(() => 0);
  const caio = await (async () => { const p = await entrar('caio@t.test'); return p; })();
  r = await caio.api('auth.eu', {});
  console.log('Casas e grupos');
  r = await caio.api('clientes.listar', {});
  ok('vê só as casas do Grupo 8.2', r.ok && r.dados.itens.length >= 1 && r.dados.itens.every(c => c.grupoId === 2), r);
  r = await caio.api('clientes.obter', { id: 1 });
  ok('não abre casa de outro grupo', !r.ok, r);
  r = await caio.api('clientes.grupos', {});
  ok('lista de grupos: só o dele', r.ok && r.dados.map(g => g.id).join() === '2', r);
  r = await caio.api('clientes.salvar', { nome: 'Casa Nova Fora', grupoId: 1 });
  ok('não cadastra casa em grupo de outro', !r.ok, r);
  r = await caio.api('clientes.salvar', { nome: 'Parque das Flores', codigo: 'CO-09', grupoId: 2 });
  ok('cadastra casa no próprio grupo', r.ok, r);
  console.log('Chamados e OS');
  r = await cora.api('chamados.listar', {});
  const deOutro = r.ok && r.dados.itens.find(c => c.clienteId === 1);
  ok('coordenação sem grupo marcado continua vendo tudo', r.ok && !!deOutro, r);
  r = await caio.api('chamados.listar', {});
  ok('lista de chamados só com casas do grupo', r.ok && r.dados.itens.every(c => c.clienteId !== 1), r);
  r = await caio.api('chamados.obter', { id: deOutro.id });
  ok('não abre chamado de casa de outro grupo', !r.ok, r);
  r = await caio.api('chamados.salvar', { clienteId: 1, tipoServico: 'Elétrica', necessidade: 'x', status: 'Falta orçamento' });
  ok('não abre chamado para casa de outro grupo', !r.ok, r);
  r = await caio.api('chamados.salvar', { clienteId: 3, tipoServico: 'Civil (paredes, piso, pintura)', necessidade: 'Trinca na parede do salão', status: 'Falta orçamento' });
  ok('abre chamado para casa do grupo', r.ok, r);
  r = await caio.api('os.listar', { grupo: '' });
  ok('OS: só das casas do grupo', r.ok && r.dados.itens.every(o => o.clienteId !== 1), r);
  r = await cora.api('os.listar', { grupo: '' });
  const osOutro = r.ok && r.dados.itens.find(o => o.clienteId === 1);
  if (osOutro) { r = await caio.api('os.obter', { id: osOutro.id }); ok('não abre OS de casa de outro grupo', !r.ok, r); }
  r = await caio.api('inicio.resumo', {});
  ok('Início abre sem erro', r.ok, r);
  r = await caio.api('chamados.resumo', {});
  ok('indicadores de chamados abrem', r.ok, r);
  console.log('Telas');
  for (const t of ['inicio', 'chamados', 'clientes', 'os']) { await caio.goto(base + '/#/' + t); await caio.waitForTimeout(1200); }
  await caio.goto(base + '/#/clientes'); await caio.waitForTimeout(1200); await caio.screenshot({ path: `${S}/g1-casas-caio.png` });
  await admin.goto(base + '/#/usuarios'); await admin.waitForTimeout(1200);
  await admin.locator('tr', { hasText: 'Caio Coordenação 8.2' }).getByRole('button', { name: 'Editar' }).click(); await admin.waitForTimeout(800);
  await admin.screenshot({ path: `${S}/g2-usuario-caio.png`, fullPage: true });
  ok('cadastro mostra "Grupos que coordena"', await admin.locator('text=Grupos que coordena').count() > 0);
  console.log('ERROS JS:', JSON.stringify(erros));
  console.log(falhas ? `${falhas} DE ${total} FALHARAM` : `TODOS OS ${total} PASSARAM`);
  await b.close(); process.exit(falhas ? 1 : 0);
})();
