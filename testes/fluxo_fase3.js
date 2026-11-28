/* CCB v2 fase 3 — visitas do CNS como OS + Área da Casa de Oração (roda depois das fases 1 e 2; ver rodar_tudo.sh) */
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
    /* envio de imagem (foto ou assinatura) pelo mesmo caminho do app */
    p.enviar = async (acao, dados) => p.evaluate(async ([acao, dados]) => {
      const c = document.createElement('canvas'); c.width = 200; c.height = 120; const g = c.getContext('2d'); g.fillStyle = '#3a7'; g.fillRect(0, 0, 200, 120); g.fillStyle = '#000'; g.fillText('teste', 20, 60);
      const blob = await new Promise(r => c.toBlob(r, 'image/png'));
      try { return { ok: true, dados: await K.enviarArquivo(acao, blob, dados) }; } catch (e) { return { ok: false, erro: e.message }; } }, [acao, dados]);
    return p;
  }
  const olga = await entrar('olga@t.test'), cida = await entrar('cida@t.test'), cora = await entrar('cora@t.test'), teo = await entrar('teo@t.test'),
        rita = await entrar('rita@t.test'), lucia = await entrar('lucia@t.test'), celio = await entrar('celio@t.test');

  console.log('Visitas: quem pode e o que vê');
  let r = await olga.api('os.opcoes', { modo: 'visita' });
  ok('orientadora: só as casas do Grupo 8.1 para visitar', r.ok && r.dados.casas.map(c => c.id).sort().join() === '1,2', r);
  ok('checklist de visita padrão já vem pronto', r.ok && r.dados.checklists.length && r.dados.checklists[0].itens.length >= 5, r);
  ok('orientadora não mexe nos checklists (só a Coordenação CNS)', r.ok && !r.dados.podeChecklists, r);
  r = await olga.api('os.visita.checklists.salvar', { checklists: [{ nome: 'x', itens: ['a'] }] });
  ok('…e o servidor confirma (403)', !r.ok, r);
  r = await cida.api('os.visita.checklists.salvar', { checklists: [{ nome: 'Visita de limpeza', itens: ['Salão limpo', 'Banheiros limpos e abastecidos', 'DML organizado', 'Estoque do DML conferido'] }, { nome: 'Visita rápida', itens: ['Salão limpo'] }] });
  ok('Coordenação CNS cria/edita os checklists de visita', r.ok && r.dados.checklists.length === 2, r);
  r = await olga.api('os.opcoes', { modo: 'visita' });
  ok('orientadora já recebe os checklists novos', r.ok && r.dados.checklists.map(c => c.nome).join() === 'Visita de limpeza,Visita rápida', r);
  r = await olga.api('os.visita.criar', { clienteId: 3, etapas: [{ grupo: 'Visita', nome: 'Salão limpo' }] });
  ok('orientadora não cria visita em casa de outro grupo', !r.ok && /grupo/.test(r.erro || ''), r);
  r = await celio.api('os.visita.criar', { clienteId: 1, etapas: [{ grupo: 'Visita', nome: 'Salão limpo' }] });
  ok('Compras não cria visita', !r.ok, r);
  const itens = ['Salão limpo', 'Banheiros limpos e abastecidos', 'DML organizado', 'Estoque do DML conferido'];
  r = await olga.api('os.visita.criar', { clienteId: 1, checklist: 'Visita de limpeza', etapas: itens.map(n => ({ grupo: 'Visita de limpeza', nome: n })), dataPrev: '2026-12-02', horaPrev: '09:00', orientacoes: 'Visita mensal de acompanhamento.', contato: 'Irmã Rita' });
  ok('orientadora cria a visita V-1 para Jardim Ingás', r.ok && r.dados.numero === 'V-1' && r.dados.tipo === 'visita' && r.dados.etapasTotal === 4 && r.dados.status === 'Agendada', r);
  const vis = r.dados;
  ok('a visita fica com a orientadora como quem visita', vis && vis.tecnicos.map(t => t.nome).join() === 'Olga Orientadora', vis && vis.tecnicos);
  r = await cida.api('os.listar', { grupo: 'abertas' });
  ok('Coordenação CNS vê a visita', r.ok && r.dados.itens.some(o => o.id === vis.id), r);
  r = await cora.api('os.listar', { grupo: '' });
  ok('Coordenação de Manutenção: visita não aparece nas OS da manutenção', r.ok && !r.dados.itens.some(o => o.tipo === 'visita'), r);
  const osManut = r.ok && r.dados.itens[0];
  r = await teo.api('os.listar', { grupo: '' });
  ok('técnico não vê visitas', r.ok && !r.dados.itens.some(o => o.tipo === 'visita'), r);
  r = await olga.api('os.listar', { grupo: '' });
  ok('orientadora vê só visitas (nenhuma OS de manutenção)', r.ok && r.dados.itens.length >= 1 && r.dados.itens.every(o => o.tipo === 'visita'), r);
  if (osManut) { r = await olga.api('os.obter', { id: osManut.id }); ok('orientadora não abre OS de manutenção', !r.ok, r); }

  console.log('Visita em campo: checklist, fotos por etapa, assinaturas, conclusão');
  r = await olga.api('os.mudar_status', { id: vis.id, status: 'Em execução' });
  ok('orientadora inicia a visita', r.ok && r.dados.status === 'Em execução', r);
  const et = r.dados.etapas;
  for (const [i, st] of [[0, "concluida"], [1, "concluida"], [2, "problema"], [3, "concluida"]]) r = await olga.api("os.etapa.status", { osId: vis.id, id: et[i].id, status: st });
  ok('itens marcados (3 OK, 1 Não OK)', r.ok && r.dados.etapas.filter(e => e.status === 'concluida').length === 3 && r.dados.etapas.some(e => e.status === 'problema'), r);
  r = await olga.enviar('os.foto.enviar', { osId: vis.id, etapaId: et[2].id, legenda: 'DML desorganizado' });
  ok('foto ligada ao item "DML organizado"', r.ok && r.dados.fotos.some(f => f.etapaId === et[2].id), r);
  r = await olga.enviar('os.foto.enviar', { osId: vis.id, legenda: 'Fachada' });
  ok('foto geral da visita', r.ok && r.dados.fotos.length === 2, r);
  r = await olga.api('os.pendencia.criar', { osId: vis.id, descricao: 'Organizar o DML até a próxima visita' });
  ok('pendência registrada', r.ok && r.dados.pendenciasAbertas === 1, r);
  r = await olga.api('os.finalizar', { osId: vis.id, conclusao: 'Casa limpa. DML precisa ser organizado.' });
  ok('não encerra sem a assinatura de quem visitou', !r.ok && /assinatura/i.test(r.erro || ''), r);
  r = await olga.enviar('os.assinatura.enviar', { osId: vis.id, quem: 'tecnico', nome: 'Olga Orientadora' });
  ok('assinatura da orientadora', r.ok && r.dados.assinaturas.tecnico, r);
  r = await olga.enviar('os.assinatura.enviar', { osId: vis.id, quem: 'cliente', nome: 'Irmã Rita', cargo: 'Responsável pela limpeza' });
  ok('assinatura da Casa de Oração', r.ok && r.dados.assinaturas.cliente && r.dados.assinaturas.cliente.nome === 'Irmã Rita', r);
  r = await olga.api('os.finalizar', { osId: vis.id, conclusao: 'Casa limpa. DML precisa ser organizado.' });
  ok('visita encerrada → Concluída direto (sem passar pelo escritório)', r.ok && r.dados.status === 'Concluída' && r.dados.conclusao, r);
  r = await olga.api('os.obter', { id: vis.id });
  ok('orientadora continua vendo a visita encerrada', r.ok, r);

  console.log('Área da Casa de Oração');
  r = await rita.api('chamados.casa.resumo', {});
  ok('casa vê a própria casa e a visita encerrada', r.ok && r.dados.casas.length === 1 && r.dados.casas[0].id === 1 && r.dados.visitas.some(v => v.id === vis.id && v.status === 'Concluída'), r);
  ok('casa vê os chamados dela (da fase 1)', r.ok && r.dados.chamados.length >= 1, r);
  r = await rita.api('os.obter', { id: vis.id });
  ok('casa abre o relatório da visita', r.ok && r.dados.fotos.length === 2, r);
  r = await lucia.api('os.obter', { id: vis.id });
  ok('outra casa não abre essa visita', !r.ok, r);
  r = await lucia.api('chamados.casa.abrir', { clienteId: 1, tipoServico: 'Elétrica', necessidade: 'Tomada queimada' });
  ok('casa não abre chamado para outra casa', !r.ok, r);
  r = await rita.api('chamados.casa.abrir', { tipoServico: 'Inventado', necessidade: 'xxxxxx' });
  ok('tipo de serviço precisa existir', !r.ok, r);
  r = await rita.api('chamados.casa.abrir', { tipoServico: 'Elétrica', necessidade: 'Tomada do salão sem energia, lado esquerdo.', comQuemFalar: 'Irmã Rita (11) 90000-0000' });
  ok('casa pede manutenção → vira chamado', r.ok && r.dados.numero > 0, r);
  const novo = r.dados;
  r = await cora.api('chamados.obter', { id: novo.id });
  ok('Coordenação recebe o chamado "Falta orçamento", origem Casa de Oração', r.ok && r.dados.status === 'Falta orçamento' && r.dados.tipoServico === 'Elétrica', r);
  r = await cora.api('notificacoes.listar', {});
  ok('Coordenação recebe o aviso', r.ok && JSON.stringify(r.dados).includes('aberto pela casa'), r);
  r = await rita.api('chamados.listar', {});
  ok('casa não entra na lista geral de chamados', !r.ok, r);

  console.log('Telas');
  await olga.goto(base + '/#/visitas'); await olga.waitForTimeout(1500); await olga.screenshot({ path: `${S}/v1-visitas.png` });
  ok('menu da orientadora tem "Visitas CNS"', await olga.locator('.menu-item', { hasText: 'Visitas CNS' }).count() > 0);
  await olga.getByRole('button', { name: 'Nova visita' }).click(); await olga.waitForTimeout(600); await olga.screenshot({ path: `${S}/v2-nova-visita.png` });
  ok('Nova visita mostra as casas e o checklist', await olga.locator('.painel select option', { hasText: 'Jardim das Palmas' }).count() > 0 && /Salão limpo/.test(await olga.locator('.painel textarea').last().inputValue()));
  await olga.keyboard.press('Escape'); await olga.waitForTimeout(300);
  ok('visita encerrada sai de "Em aberto"', await olga.locator('tr.os-lin').count() === 0);
  await olga.selectOption('select[aria-label=Filtrar]', ''); await olga.waitForTimeout(800);
  await olga.locator('tr.os-lin, .os-card').first().click(); await olga.waitForTimeout(1200); await olga.screenshot({ path: `${S}/v3-visita.png`, fullPage: true });
  ok('detalhe abre como "Visita V-1"', await olga.locator('.painel', { hasText: 'Visita V-1' }).count() > 0);
  const [pop] = await Promise.all([olga.waitForEvent('popup'), olga.getByRole('button', { name: 'Relatório PDF' }).click()]);
  await pop.waitForTimeout(2000); await pop.pdf({ path: `${S}/visita.pdf`, format: 'A4' });
  const txt = await pop.locator('body').innerText();
  ok('relatório: "Relatório de visita", assinaturas da orientadora e da casa', /Relatório de visita/.test(txt) && /Responsável pela Casa de Oração/.test(txt) && /Irmã Rita/.test(txt), txt.slice(0, 300));
  await cida.goto(base + '/#/visitas'); await cida.waitForTimeout(1200);
  await cida.getByRole('button', { name: 'Checklists de visita' }).click(); await cida.waitForTimeout(500); await cida.screenshot({ path: `${S}/v4-checklists.png` });
  ok('Coordenação CNS abre os checklists de visita', await cida.locator('.painel', { hasText: 'Checklists de visita' }).count() > 0);
  await rita.goto(base + '/'); await rita.waitForTimeout(1800); await rita.screenshot({ path: `${S}/v5-casa.png`, fullPage: true });
  ok('casa abre na "Área da Casa de Oração"', await rita.locator('text=ÁREA DA CASA DE ORAÇÃO').count() > 0);
  ok('menu da casa: Minha Casa de Oração e CNS Limpeza', await rita.locator('.menu-item', { hasText: 'Minha Casa de Oração' }).count() > 0 && await rita.locator('.menu-item', { hasText: 'CNS Limpeza' }).count() > 0);
  await rita.setViewportSize({ width: 390, height: 844 }); await rita.waitForTimeout(500); await rita.screenshot({ path: `${S}/v6-casa-celular.png`, fullPage: true });
  ok('celular sem rolagem lateral', await rita.evaluate(() => document.documentElement.scrollWidth <= 392));
  await cora.goto(base + '/#/os'); await cora.waitForTimeout(1200);
  ok('menu da Coordenação de Manutenção não mostra Visitas CNS', await cora.locator('.menu-item', { hasText: 'Visitas CNS' }).count() === 0);

  console.log('ERROS JS:', JSON.stringify(erros));
  console.log(falhas ? `${falhas} DE ${total} FALHARAM` : `TODOS OS ${total} PASSARAM`);
  await b.close(); process.exit(falhas ? 1 : 0);
})();
