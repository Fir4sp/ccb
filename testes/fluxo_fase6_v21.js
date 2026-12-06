/* CCB v2.1 — lapidação: perfis (Apoio, Gestão, Secretário da Manutenção, Manutenção local, Escrita, Secretaria do Setor),
   chamado (valor estimado de materiais, anexos, regras da Manutenção local), Casas (cartões/lista, ministério, cultos, foto),
   Usuários (uma lista só), autocadastro, Segurança do Trabalho (voluntários, certificados, EPI) e Secretaria. */
const { chromium } = require('playwright');
const S = process.argv[2]; const base = 'http://127.0.0.1:8300';
let falhas = 0, total = 0; const ok = (n, c, info) => { total++; if (c) console.log('  ✔ ' + n); else { falhas++; console.log('  ✘ ' + n + '  → ' + String(JSON.stringify(info)).slice(0, 300)); } };
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAAF0lEQVR4nGNkYPjPQApgIkn1qIZRDdQDAJ8zAR/m5jVQAAAAAElFTkSuQmCC';
const PDF = Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[]/Count 0>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF').toString('base64');
(async () => {
  const b = await chromium.launch(); const erros = [];
  async function pagina(email, senha) {
    const ctx = await b.newContext({ viewport: { width: 1366, height: 860 } }); const p = await ctx.newPage();
    p.on('pageerror', e => erros.push((email || 'anon') + ' JS: ' + e.message));
    await p.goto(base + '/'); await p.waitForTimeout(500);
    if (email) {
      await p.locator('input[type=email]').first().fill(email); await p.locator('input[type=password]').first().fill(senha || 'Senha1234'); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
      if (await p.locator('text=Aceitar e continuar').count()) { await p.locator('input[type=checkbox]').first().check(); await p.click('text=Aceitar e continuar'); await p.waitForTimeout(1200); }
    }
    p.api = async (acao, dados, porta) => p.evaluate(async ([acao, dados, porta]) => { const r = await fetch(porta || 'api.php', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-KSAAS': '1' }, body: JSON.stringify({ acao, dados }) }); return r.json(); }, [acao, dados || {}, porta || null]);
    p.up = async (acao, dados, b64, nome, tipo, porta) => p.evaluate(async ([acao, dados, b64, nome, tipo, porta]) => {
      const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); const f = new FormData(); f.append('acao', acao);
      Object.keys(dados).forEach(k => f.append(k, dados[k])); f.append('arquivo', new Blob([bin], { type: tipo }), nome);
      const r = await fetch(porta || 'api.php', { method: 'POST', credentials: 'same-origin', headers: { 'X-KSAAS': '1' }, body: f }); return r.json(); }, [acao, dados || {}, b64, nome, tipo, porta || null]);
    return p;
  }
  const adm = await pagina('admin@t.test'), cora = await pagina('cora@t.test'), gil = await pagina('gil@t.test'), sara = await pagina('sara@t.test'), rita = await pagina('rita@t.test'),
        lucia = await pagina('lucia@t.test'), cida = await pagina('cida@t.test');
  let r;
  const fechar = async p => { await p.waitForTimeout(600); if (await p.locator('text=Entendi').count()) { await p.locator('text=Entendi').first().click(); await p.waitForTimeout(300); } };
  const ir = async (p, t) => { await p.goto(base + '/#/' + t); await p.reload(); await p.waitForTimeout(1500); await fechar(p); };

  console.log('Usuários: funções locais precisam de casa; data de batismo');
  r = await adm.api('usuarios.salvar', { nome: 'Mário Manutenção Local', email: 'mlocal@t.test', perfil: 'tecnico', senha: 'Senha1234' });
  ok('Manutenção local sem casa é recusada', !r.ok && /Casa de Ora/.test(r.erro), r);
  r = await adm.api('usuarios.salvar', { nome: 'Mário Manutenção Local', email: 'mlocal@t.test', perfil: 'tecnico', senha: 'Senha1234', clienteId: 1, dataBatismo: '2001-05-20' });
  ok('Manutenção local ligada à casa 1', r.ok && r.dados.clienteId === 1 && r.dados.dataBatismo === '2001-05-20', r);
  for (const [nome, email, perfil, extra] of [['Elisa da Escrita', 'escrita@t.test', 'escrita', { clienteId: 1 }], ['Samuel Secretário Manutenção', 'secman@t.test', 'sec_manut', {}], ['Sônia Secretaria do Setor', 'secsetor@t.test', 'sec_setor', {}]]) {
    r = await adm.api('usuarios.salvar', Object.assign({ nome, email, perfil, senha: 'Senha1234' }, extra)); ok('cria ' + perfil, r.ok, r);
  }
  const ids = {}; (await adm.api('usuarios.listar')).dados.forEach(u => { ids[u.email] = u.id; });
  await adm.api('usuarios.definir_senha', { id: ids['mlocal@t.test'], senha: 'Senha1234' });
  const mlocal = await pagina('mlocal@t.test'), escrita = await pagina('escrita@t.test'), secman = await pagina('secman@t.test'), secsetor = await pagina('secsetor@t.test');
  for (const p of [mlocal, escrita, secman, secsetor]) if (await p.locator('text=Trocar senha').count() || await p.locator('input[type=password]').count() >= 2) {
    const ins = p.locator('input[type=password]'); const n = await ins.count(); for (let i = 0; i < n; i++) await ins.nth(i).fill(i === 0 ? 'Senha1234' : 'Senha5678'); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  }
  r = await adm.api('usuarios.listar'); ok('lista de usuários traz grupos e casa', r.ok && r.dados.some(u => u.email === 'escrita@t.test' && u.clienteNome), r);

  console.log('Chamado: valor estimado de materiais e alçada');
  const orc = (mat, serv) => ({ servicos: [{ nome: 'Mão de obra', qtd: 1, unit: serv }], materiais: [{ nome: 'Fio 2,5', qtd: 2, unit: mat / 2, un: 'rolo' }], maquinas: [], imposto: { on: true, pct: 10 }, rt: { on: false, pct: 0 }, desconto: { tipo: 'valor', valor: 0 }, pagamentos: [], markup: 0 });
  r = await cora.api('chamados.salvar', { clienteId: 1, tipoServico: 'Hidráulica e esgoto', necessidade: 'Torneira', status: 'Aguardando aprovação', obs: 'observação antiga', orcamento: orc(400, 5000) });
  ok('valor = só materiais (R$ 400) e a Coordenação/Apoio aprova', r.ok && r.dados.valor === 400 && r.dados.aprovacao.nivelExigido === 'coord', r); const cv = r.dados;
  r = await cora.api('chamados.salvar', Object.assign({}, cv, { obs: undefined, orcamento: orc(400, 5000) }));
  ok('salvar sem o campo observação não apaga o que já existe', r.ok && r.dados.obs === 'observação antiga', r);
  r = await secman.api('chamados.listar', {}); ok('Secretário da Manutenção vê todos os chamados', r.ok && r.dados.total >= 1, r);
  r = await secman.api('chamados.obter', { id: cv.id }); ok('Secretário da Manutenção não aprova (sem alçada)', r.ok && !r.dados.aprovacao.podeAprovar, r);
  r = await gil.api('chamados.salvar', { clienteId: 3, tipoServico: 'Outros', necessidade: 'Teste da Gestão', status: 'Falta orçamento' }); ok('Gestão da Manutenção abre chamado em qualquer casa', r.ok, r);

  console.log('Manutenção local');
  r = await mlocal.api('chamados.salvar', { clienteId: 3, tipoServico: 'Outros', necessidade: 'Outra casa', status: 'Falta orçamento' }); ok('não abre chamado de outra casa', !r.ok, r);
  r = await mlocal.api('chamados.salvar', { clienteId: 1, tipoServico: 'Elétrica', necessidade: 'Tomada do salão', status: 'Aprovado' }); ok('chamado novo não nasce aprovado', !r.ok, r);
  r = await mlocal.api('chamados.salvar', { clienteId: 1, tipoServico: 'Civil (paredes, piso, pintura)', necessidade: 'Pintura da fachada', status: 'Falta orçamento', orcamento: orc(300, 0) }); ok('abre chamado da própria casa com materiais', r.ok && r.dados.valor === 300, r); const cl = r.dados;
  r = await mlocal.api('chamados.listar', {}); ok('lista só chamados da própria casa', r.ok && r.dados.itens.every(c => c.clienteId === 1), r);
  r = await mlocal.api('chamados.salvar', Object.assign({}, cl, { status: 'Aguardando aprovação', orcamento: orc(300, 0) })); ok('manda para aprovação', r.ok && r.dados.status === 'Aguardando aprovação', r);
  r = await mlocal.api('chamados.salvar', Object.assign({}, cl, { status: 'Aguardando aprovação', necessidade: 'mudou', orcamento: orc(300, 0) })); ok('depois que saiu da casa, só acompanha (não altera)', !r.ok || r.dados.necessidade !== 'mudou', r);
  r = await mlocal.api('chamados.mudar_status', { id: cl.id, status: 'Concluído' }); ok('não encerra antes de aprovado', !r.ok, r);
  r = await cora.api('chamados.aprovacao', { id: cl.id, acao: 'aprovar' }); ok('Apoio aprova (R$ 300)', r.ok && r.dados.status === 'Aprovado', r);
  r = await mlocal.api('os.criar', { chamadoId: cl.id, etapas: [], tecnicos: [] }); ok('Manutenção local abre a OS do chamado aprovado da casa', r.ok, r);
  r = await mlocal.api('os.listar', {}); ok('vê a OS da própria casa', r.ok && (r.dados.itens || r.dados).length >= 1, r);
  r = await mlocal.api('chamados.mudar_status', { id: cl.id, status: 'Concluído' }); ok('no fim, encerra o chamado', r.ok && r.dados.status === 'Concluído', r);

  console.log('Anexos do chamado');
  r = await mlocal.up('chamados.anexo.enviar', { chamadoId: cl.id, categoria: 'foto' }, PNG, 'foto.png', 'image/png'); ok('Manutenção local manda foto do problema', r.ok && r.dados.some(a => a.categoria === 'foto'), r);
  r = await cora.up('chamados.anexo.enviar', { chamadoId: cl.id, categoria: 'orcamento' }, PDF, 'orcamento.pdf', 'application/pdf'); ok('Apoio anexa orçamento em PDF', r.ok && r.dados.some(a => a.categoria === 'orcamento'), r);
  const anexos = r.dados;
  r = await rita.api('chamados.anexo.listar', { chamadoId: cl.id }); ok('a Casa vê os anexos do chamado dela', r.ok && r.dados.length === 2, r);
  r = await rita.up('chamados.anexo.enviar', { chamadoId: cl.id, categoria: 'foto' }, PNG, 'casa.png', 'image/png'); ok('a Casa também anexa foto', r.ok, r);
  r = await lucia.api('chamados.anexo.listar', { chamadoId: cl.id }); ok('outra casa não vê', !r.ok, r);
  const st = await lucia.evaluate(async id => (await fetch('api.php?acao=anexos.abrir&id=' + id)).status, anexos[0].id); ok('outra casa não baixa o arquivo', st === 404, st);
  const st2 = await rita.evaluate(async id => (await fetch('api.php?acao=anexos.abrir&id=' + id)).status, anexos[0].id); ok('a Casa baixa o arquivo', st2 === 200, st2);

  console.log('Escrita');
  r = await escrita.api('chamados.casa.resumo', {}); ok('Escrita vê a área da própria casa', r.ok && r.dados.casas.length === 1 && r.dados.casas[0].id === 1 && r.dados.podeAbrir === false, r);
  r = await escrita.api('chamados.salvar', { clienteId: 1, tipoServico: 'Outros', necessidade: 'x', status: 'Falta orçamento' }); ok('Escrita não altera chamados', !r.ok, r);
  r = await escrita.api('cns.rest', { metodo: 'GET', caminho: '/cns/pedidos' }); ok('Escrita abre os pedidos de limpeza da casa', r.ok, r);

  console.log('Casas de Oração: ministério, cultos e foto');
  r = await cora.api('clientes.obter', { id: 1 });
  r = await cora.api('clientes.salvar', Object.assign({}, r.dados, { ministerio: [{ cargo: 'Ancião', nome: 'Irmão Pedro', telefone: '11 9999-0000' }], cultos: [{ dia: 'Domingo', hora: '18:30', tipo: 'Culto oficial' }, { dia: 'Quarta', hora: '19:30', tipo: 'Culto oficial' }, { dia: 'Feriado', hora: 'x' }] }));
  ok('salva ministério e dias de culto (ignora dia inválido)', r.ok && r.dados.ministerio[0].nome === 'Irmão Pedro' && r.dados.cultos.length === 2, r);
  r = await cora.up('clientes.foto', { clienteId: 1 }, PNG, 'casa.png', 'image/png'); ok('foto da casa', r.ok && r.dados.fotoId, r);

  console.log('Autocadastro');
  r = await adm.api('usuarios.autocad.link'); ok('administrador tem o link', r.ok && /#\/cadastro\/[a-f0-9]{24}$/.test(r.dados.url), r); const cod = r.dados.codigo;
  const anon = await pagina(null);
  r = await anon.api('cadastro.dados', { codigo: cod }, 'cadastro.php'); ok('página pública traz funções (sem Administrador) e casas', r.ok && !r.dados.funcoes.some(f => f.perfil === 'admin') && r.dados.casas.length >= 2, r);
  r = await anon.api('cadastro.dados', { codigo: 'a'.repeat(24) }, 'cadastro.php'); ok('código errado não abre', !r.ok, r);
  const cad = (o) => Object.assign({ codigo: cod, nome: 'Zeca da Manutenção', email: 'zeca@t.test', telefone: '11 98888-7777', funcao: 'tecnico', casaId: 2, grupoId: '', dataBatismo: '1999-03-10', senha: 'Zeca12345' }, o);
  r = await anon.up('cadastro.enviar', cad({ funcao: 'admin' }), PNG, 'f.png', 'image/png', 'cadastro.php'); ok('não aceita declarar Administrador', !r.ok, r);
  r = await anon.up('cadastro.enviar', cad({}), PNG, 'f.png', 'image/png', 'cadastro.php'); ok('Manutenção local sem conflito: acesso liberado na hora', r.ok && r.dados.liberado, r);
  const zeca = await pagina('zeca@t.test', 'Zeca12345'); r = await zeca.api('auth.eu'); ok('entra com a senha que criou, preso à casa 2, com foto e batismo', r.ok && r.dados.usuario.clienteId === 2 && r.dados.usuario.fotoId && r.dados.usuario.dataBatismo === '1999-03-10', r);
  r = await anon.up('cadastro.enviar', cad({ nome: 'Ana Apoio', email: 'ana@t.test', funcao: 'coord', casaId: '', grupoId: 1 }), PNG, 'f.png', 'image/png', 'cadastro.php'); ok('Apoio fica aguardando o administrador', r.ok && !r.dados.liberado, r);
  r = await anon.api('auth.login', { email: 'ana@t.test', senha: 'Zeca12345' }); ok('enquanto aguarda, o login avisa "aguardando liberação"', !r.ok && /aguardando liberação/.test(r.erro), r);
  r = await anon.up('cadastro.enviar', cad({ nome: 'Rita Repetida', email: 'rita@t.test', funcao: 'tecnico', casaId: 1 }), PNG, 'f.png', 'image/png', 'cadastro.php'); ok('e-mail já cadastrado = conflito, vai para o administrador (sem revelar o e-mail)', r.ok && !r.dados.liberado && !r.dados.motivos.some(m => /e-mail/.test(m)), r);
  r = await adm.api('usuarios.autocad.listar'); const pend = r.dados.itens.filter(x => x.status === 'pendente'); ok('administrador vê 2 pedidos aguardando, com conflitos', pend.length === 2 && pend.some(x => x.conflitos.length), r);
  const pa = pend.find(x => x.email === 'ana@t.test');
  r = await adm.api('usuarios.autocad.aprovar', { id: pa.id, perfil: 'coord', grupoId: 1 }); ok('administrador libera o Apoio', r.ok, r);
  const ana = await pagina('ana@t.test', 'Zeca12345'); r = await ana.api('auth.eu'); ok('Apoio entra com a própria senha e fica no grupo', r.ok && (r.dados.usuario.perfis || []).indexOf('coord') >= 0, r);
  const pr = pend.find(x => x.email === 'rita@t.test');
  r = await adm.api('usuarios.autocad.recusar', { id: pr.id, motivo: 'Duplicado' }); ok('administrador recusa com motivo', r.ok, r);

  console.log('Segurança do Trabalho: voluntários e certificados');
  r = await rita.api('seguranca.vol.salvar', { clienteId: 1, nome: 'José Eletricista', funcao: 'Eletricista', telefone: '11 97777-6666' }); ok('a Casa cadastra voluntário (sem login)', r.ok && !r.dados.temLogin, r); const vol = r.dados;
  r = await lucia.api('seguranca.vol.salvar', { clienteId: 1, nome: 'Intruso' }); ok('outra casa não cadastra na casa 1', !r.ok, r);
  r = await rita.api('seguranca.cert.salvar', { voluntarioId: vol.id, treinamento: 'NR 10', realizadoEm: '2026-11-10' }); ok('a Casa não emite certificado (só a Segurança)', !r.ok, r);
  r = await sara.api('seguranca.cert.salvar', { voluntarioId: vol.id, treinamento: 'NR 10 — Segurança em instalações elétricas', realizadoEm: '2026-11-10', validoAte: '2028-11-10', cargaHoraria: '40 h', instrutor: 'Sara' }); ok('Segurança emite certificado NR 10', r.ok, r); const cert = r.dados;
  r = await sara.up('seguranca.cert.assinar', { id: cert.id, nome: 'Sara Segurança' }, PNG, 'ass.png', 'image/png'); ok('técnico de segurança assina com o dedo', r.ok && r.dados.assinado, r);
  r = await escrita.api('seguranca.cert.listar', { clienteId: 1 }); ok('Escrita vê os certificados da casa', r.ok && r.dados.length === 1, r);
  r = await mlocal.api('seguranca.cert.html', { id: cert.id }); ok('Manutenção local (encarregado) imprime o certificado', r.ok && /José Eletricista/.test(r.dados.html) && /data:image\/png;base64/.test(r.dados.html), r);
  r = await rita.api('seguranca.cert.link', { id: cert.id }); ok('link para WhatsApp', r.ok && /certificado\.php\?t=[a-f0-9]{40}$/.test(r.dados.url), r);
  const pubCert = await anon.evaluate(async u => { const x = await fetch(u.replace(/^https?:\/\/[^/]+\//, '/')); return [x.status, await x.text()]; }, r.dados.url);
  ok('certificado abre pelo link sem login', pubCert[0] === 200 && /José Eletricista/.test(pubCert[1]), pubCert[0]);
  r = await lucia.api('seguranca.cert.html', { id: cert.id }); ok('outra casa não vê o certificado', !r.ok, r);

  console.log('EPI: pedido e entrega (base única)');
  r = await rita.api('seguranca.epi.pedir', { clienteId: 1, item: 'Luva isolante', tamanho: 'M', quantidade: 2, motivo: 'Troca de disjuntor' }); ok('a Casa pede EPI', r.ok, r); const ped = r.dados.id;
  r = await mlocal.up('seguranca.epi.entregar', { clienteId: 1, voluntarioId: vol.id, item: 'Luva isolante', tamanho: 'M', quantidade: 2, ca: '12345', entregueEm: '2026-12-06', pedidoId: ped, origem: 'chamados' }, PNG, 'ass.png', 'image/png');
  ok('Manutenção local registra a entrega (pela Manutenção) com assinatura', r.ok, r);
  r = await cida.up('seguranca.epi.entregar', { clienteId: 2, pessoa: 'Maria Limpeza', item: 'Luva de látex', quantidade: 1, entregueEm: '2026-12-06', origem: 'limpeza' }, PNG, 'ass.png', 'image/png'); ok('Coordenação CNS registra entrega (pelo CNS Limpeza)', r.ok, r);
  r = await sara.api('seguranca.epi.entregas', {}); ok('Segurança vê as entregas das duas origens na mesma lista', r.ok && r.dados.some(e => e.origem === 'chamados') && r.dados.some(e => e.origem === 'limpeza'), r);
  r = await sara.api('seguranca.epi.pedidos', {}); ok('pedido atendido pela entrega', r.ok && r.dados.find(p => p.id === ped).status === 'atendido', r);
  r = await lucia.api('seguranca.epi.entregas', {}); ok('outra casa não vê as entregas da casa 1 e 2', r.ok && r.dados.every(e => e.clienteId === 3), r);
  r = await sara.api('seguranca.pareceres', {}); ok('Segurança vê os chamados que pedem parecer', r.ok && r.dados.length >= 1, r);
  r = await cora.api('chamados.seg.designar', { chamadoId: cl.id, usuarioIds: [5] }); ok('Apoio designa técnico de segurança no chamado', r.ok && r.dados.segDesignados.length === 1, r);

  console.log('Secretaria do Setor');
  const amanha = new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10);
  r = await rita.api('secretaria.salvar', { tipo: 'evento', titulo: 'X', data: amanha }); ok('a Casa não publica', !r.ok, r);
  r = await secsetor.api('secretaria.salvar', { tipo: 'evento', titulo: 'Batismo na Casa Central', data: amanha, hora: '19:30', local: 'Casa Central' }); ok('Secretaria publica evento', r.ok, r);
  r = await rita.api('secretaria.destaques'); ok('todos veem o destaque', r.ok && r.dados.some(p => p.titulo === 'Batismo na Casa Central'), r);
  r = await secsetor.up('secretaria.doc.enviar', { titulo: 'Lista de batismos — novembro', categoria: 'Batismos' }, PDF, 'lista.pdf', 'application/pdf'); ok('Secretaria envia documento', r.ok, r);
  r = await rita.api('secretaria.doc.listar'); ok('a Casa consulta os documentos', r.ok && r.dados.itens.length === 1 && !r.dados.podeEnviar, r);
  const st3 = await rita.evaluate(async id => (await fetch('api.php?acao=anexos.abrir&id=' + id)).status, r.dados.itens[0].anexoId); ok('a Casa baixa o documento', st3 === 200, st3);

  console.log('Telas');
  const v = await pagina('rita@t.test'); await v.waitForTimeout(800);
  ok('destaque da Secretaria aparece ao abrir o sistema', await v.locator('text=Agenda da Secretaria').count() > 0);
  await v.screenshot({ path: `${S}/v21-01-destaque.png` });
  await v.click('text=Entendi'); await v.waitForTimeout(400);
  ok('menu da Casa tem Segurança do Trabalho e Secretaria', await v.locator('nav >> text=Segurança do Trabalho').count() > 0 && await v.locator('nav >> text=Secretaria do Setor').count() > 0);
  await v.locator('text=Fotos e arquivos').first().click().catch(() => {}); await v.waitForTimeout(800); await v.screenshot({ path: `${S}/v21-02-casa-anexos.png` });
  await ir(adm, 'clientes');
  ok('Casas em cartões', await adm.locator('.casa-cartao').count() >= 3); await adm.screenshot({ path: `${S}/v21-03-casas-cartoes.png` });
  await adm.click('button:has-text("Lista")'); await adm.waitForTimeout(500); ok('e em lista', await adm.locator('table.tabela').count() > 0); await adm.screenshot({ path: `${S}/v21-04-casas-lista.png` });
  await adm.click('button:has-text("Cartões")'); await adm.waitForTimeout(300);
  await adm.locator('.casa-cartao', { hasText: 'Jardim Ingás' }).locator('button:has-text("Abrir")').click(); await adm.waitForTimeout(800); await adm.screenshot({ path: `${S}/v21-05-casa-form.png`, fullPage: true });
  ok('formulário da casa com ministério e cultos', await adm.locator('text=Irmão do ministério').count() > 0 && await adm.locator('text=Dias de culto').count() > 0);
  await ir(adm, 'usuarios');
  ok('Usuários numa lista só (sem "Equipe da empresa")', await adm.locator('text=Equipe da empresa').count() === 0 && await adm.locator('text=Todos os departamentos').count() > 0);
  await adm.screenshot({ path: `${S}/v21-06-usuarios.png` });
  const vc = await pagina('cora@t.test'); await fechar(vc);
  ok('OS dentro do grupo Manutenção', await vc.evaluate(() => { const g = [...document.querySelectorAll('nav .menu-grupo')].find(x => x.textContent === 'Manutenção'); let n = g && g.nextElementSibling, achou = false; while (n && !n.classList.contains('menu-grupo')) { if (/Ordens de serviço/.test(n.textContent)) achou = true; n = n.nextElementSibling; } return achou; }));
  await ir(vc, 'chamados');
  await vc.click('text=Novo chamado'); await vc.waitForTimeout(2200);
  ok('chamado sem "Observação interna" e com "Serviços a serem executados"', await vc.locator('text=Observação interna').count() === 0 && await vc.locator('text=Serviços a serem executados').count() > 0);
  ok('valores: só "Valor estimado de materiais"', await vc.locator('text=Valor estimado de materiais').count() > 0 && await vc.locator('text=Valor do orçamento').count() === 0);
  await vc.screenshot({ path: `${S}/v21-07-novo-chamado.png`, fullPage: true });
  await vc.keyboard.press('Escape'); await vc.goto(base + '/#/abrir/chamado/' + cl.id); await vc.waitForTimeout(2800);
  ok('chamado mostra fotos e orçamentos e a Segurança designada', await vc.locator('text=Fotos do problema').count() > 0 && await vc.locator('text=Segurança do Trabalho no serviço').count() > 0);
  await vc.screenshot({ path: `${S}/v21-08-chamado-anexos.png`, fullPage: true });
  await ir(sara, 'seguranca');
  await sara.locator('button:has-text("Voluntários e certificados")').click(); await sara.locator('text=José Eletricista').first().waitFor({ timeout: 8000 });
  await sara.locator('button:has-text("Certificados (1)")').first().click(); await sara.waitForTimeout(800);
  ok('Segurança: voluntário com certificado na tela', await sara.locator('text=José Eletricista').count() > 0 && await sara.locator('text=assinado por').count() > 0);
  await sara.screenshot({ path: `${S}/v21-09-seguranca-certificados.png`, fullPage: true });
  await sara.locator('button:has-text("Entregas de EPI")').click(); await sara.waitForTimeout(800); await sara.screenshot({ path: `${S}/v21-10-epi-entregas.png`, fullPage: true });
  await sara.locator('button:has-text("Registrar entrega")').click(); await sara.waitForTimeout(800); ok('formulário de entrega com quadro de assinatura', await sara.locator('canvas.assinar-quadro').count() > 0);
  await sara.screenshot({ path: `${S}/v21-11-epi-form.png`, fullPage: true });
  await ir(secsetor, 'secretaria'); await secsetor.screenshot({ path: `${S}/v21-12-secretaria.png`, fullPage: true });
  await anon.goto(base + '/#/cadastro/' + cod); await anon.waitForTimeout(1500);
  ok('página de autocadastro abre', await anon.locator('text=Cadastro no Sistema CCB').count() > 0); await anon.screenshot({ path: `${S}/v21-13-autocadastro.png`, fullPage: true });
  const cel = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 }); const pc = await cel.newPage(); await pc.goto(base + '/#/cadastro/' + cod); await pc.waitForTimeout(1200); await pc.screenshot({ path: `${S}/v21-14-autocadastro-celular.png`, fullPage: true });
  await ir(mlocal, 'chamados'); await mlocal.screenshot({ path: `${S}/v21-15-manutencao-local.png` });

  console.log('v2.1.1: anexos na abertura e departamento ADM');
  r = await anon.api('cadastro.dados', { codigo: cod }, 'cadastro.php');
  ok('autocadastro: departamento ADM com Casa de Oração, Escrita, Assessor de grupo e Procurador', r.ok && ['cliente', 'escrita', 'assessor', 'procurador'].every(p => r.dados.funcoes.some(f => f.perfil === p && f.depto === 'ADM')) && !r.dados.funcoes.some(f => f.depto === 'Casa de Oração'), r);
  ok('Procurador saiu da Manutenção', !r.dados.funcoes.some(f => f.perfil === 'procurador' && f.depto === 'Manutenção'));
  r = await adm.api('usuarios.salvar', { nome: 'Abel Assessor', email: 'assessor@t.test', perfil: 'assessor', senha: 'Senha1234', gruposAssessor: [1] });
  ok('cria Assessor de grupo ligado ao Grupo 8.1', r.ok, r);
  r = await adm.api('usuarios.listar'); ok('lista mostra o grupo do Assessor', r.ok && (r.dados.find(u => u.email === 'assessor@t.test') || {}).gruposAssessor.indexOf(1) >= 0, r);
  const fs = require('fs'); const tmpPng = S + '/anexo-teste.png'; fs.writeFileSync(tmpPng, Buffer.from(PNG, 'base64'));
  const tmpPdf = S + '/orcamento-teste.pdf'; fs.writeFileSync(tmpPdf, Buffer.from(PDF, 'base64'));
  await ir(vc, 'chamados'); await vc.click('text=Novo chamado'); await vc.waitForTimeout(1500);
  await vc.locator('.painel input[placeholder*="Casa de Oração"]').fill('Jardim Ing'); await vc.waitForTimeout(600); await vc.locator('.painel button:has-text("Jardim Ingás")').first().click();
  await vc.locator('.painel input[type=file][accept="image/*"]').nth(1).setInputFiles(tmpPng);
  await vc.locator('.painel input[type=file][accept*=".pdf"]').setInputFiles(tmpPdf); await vc.waitForTimeout(600);
  ok('novo chamado já mostra os arquivos escolhidos', await vc.locator('.painel >> text=orcamento-teste.pdf').count() > 0);
  await vc.screenshot({ path: `${S}/v21-16-novo-chamado-anexos.png` });
  await vc.click('.painel button:has-text("Abrir chamado")'); await vc.waitForTimeout(2500);
  r = await cora.api('chamados.listar', {}); const novoCh = r.dados.itens[0];
  r = await cora.api('chamados.anexo.listar', { chamadoId: novoCh.id }); ok('os arquivos subiram junto com o chamado novo', r.ok && r.dados.length === 2, r);
  const vr = await pagina('rita@t.test'); await fechar(vr);
  await vr.selectOption('.bloco select', { index: 1 }); await vr.locator('textarea').first().fill('Vazamento no banheiro dos irmãos');
  await vr.locator('input[type=file][accept="image/*"]').nth(1).setInputFiles(tmpPng); await vr.waitForTimeout(500);
  await vr.click('button:has-text("Enviar pedido")'); await vr.waitForTimeout(2500);
  r = await rita.api('chamados.casa.resumo', {}); const chCasa = r.dados.chamados[0];
  r = await rita.api('chamados.anexo.listar', { chamadoId: chCasa.id }); ok('pedido da casa já vai com a foto', r.ok && r.dados.length === 1 && chCasa.descricao.indexOf('Vazamento') === 0, r);

  console.log('ERROS JS:', JSON.stringify(erros));
  ok('nenhum erro de JavaScript nas telas', erros.length === 0, erros);
  console.log(falhas ? `${falhas} DE ${total} FALHARAM` : `TODOS OS ${total} PASSARAM`);
  await b.close();
})();
