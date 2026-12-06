/* =====================================================================
   Sistema CCB v2.1 — app/ccb21b.js
   · Autocadastro (página pública #/cadastro/<código>) e pedidos de acesso (administrador)
   · Segurança do Trabalho: pedidos e entregas de EPI (base única), voluntários e certificados, pareceres
   · Secretaria do Setor: eventos, reuniões, avisos e documentos; destaques ao abrir o sistema
   ===================================================================== */
(function () {
  "use strict";
  const { h, api, Campo, Texto, Senha, Aviso, Painel } = K;
  const { useState, useEffect, useRef } = React;
  const dataBR = s => s ? String(s).slice(0, 10).split("-").reverse().join("/") : "—";
  const hoje = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  const semAc = x => String(x || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const DIAS_SEM = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  const diaSemana = s => { if (!s) return ""; const d = new Date(String(s).slice(0, 10) + "T12:00:00"); return isNaN(d) ? "" : DIAS_SEM[d.getDay()]; };
  function abrirHTML(html) {
    const w = window.open("", "_blank");
    if (!w) { K.avisar("O navegador bloqueou a janela. Permita pop-ups para este site.", true); return; }
    w.document.open(); w.document.write(html); w.document.close(); w.focus();
  }
  async function blobDoQuadro(canvas) { return new Promise(r => canvas.toBlob(r, "image/png")); }

  /* ================= AUTOCADASTRO (sem login) ================= */
  async function pub(acao, dados, arquivo) {
    let corpo, cab = { "X-KSAAS": "1" };
    if (arquivo) { corpo = new FormData(); corpo.append("acao", acao); Object.keys(dados).forEach(k => corpo.append(k, dados[k] == null ? "" : dados[k])); corpo.append("arquivo", arquivo, "foto.jpg"); }
    else { cab["Content-Type"] = "application/json"; corpo = JSON.stringify({ acao, dados }); }
    const r = await fetch("cadastro.php", { method: "POST", headers: cab, body: corpo, credentials: "same-origin" });
    let j; try { j = await r.json(); } catch (e) { throw new Error("Não foi possível falar com o servidor. Tente de novo."); }
    if (!j.ok) { const e = new Error(j.erro || "Erro"); e.campos = j.campos || null; throw e; }
    return j.dados;
  }
  function codigoDoEndereco() { const m = /^#\/cadastro\/([a-f0-9]{24})/.exec(location.hash || ""); return m ? m[1] : null; }

  function Autocadastro() {
    const codigo = codigoDoEndereco();
    const [d, setD] = useState(null);
    const [erroCarga, setErroCarga] = useState("");
    const [f, setF] = useState({ nome: "", email: "", telefone: "", funcao: "", casaId: "", grupoId: "", dataBatismo: "", senha: "", senha2: "" });
    const [foto, setFoto] = useState(null);
    const [aceite, setAceite] = useState(false);
    const [campos, setCampos] = useState({});
    const [erro, setErro] = useState("");
    const [enviando, setEnviando] = useState(false);
    const [fim, setFim] = useState(null);
    const [buscaCasa, setBuscaCasa] = useState("");
    useEffect(() => { pub("cadastro.dados", { codigo }).then(setD, e => setErroCarga(e.message)); }, []);
    const mudar = k => v => setF(p => Object.assign({}, p, { [k]: v }));
    const fn = d ? d.funcoes.find(x => x.perfil === f.funcao) : null;
    async function escolherFoto(e) {
      const a = e.target.files && e.target.files[0]; e.target.value = "";
      if (!a) return;
      try { const b = K.OS && K.OS.comprimir ? await K.OS.comprimir(a) : a; setFoto({ arquivo: b, url: URL.createObjectURL(b) }); } catch (x) { setErro(x.message); }
    }
    async function enviar() {
      setErro(""); const c = {};
      if (f.senha !== f.senha2) c.senha2 = "As duas senhas não são iguais.";
      if (!K.senhaBoa(f.senha)) c.senha = "A senha precisa ter pelo menos 8 caracteres, com letras e números.";
      if (!f.funcao) c.funcao = "Escolha a sua função.";
      if (fn && fn.vinculo === "casa" && !f.casaId) c.casaId = "Escolha a sua Casa de Oração.";
      if (fn && fn.vinculo === "grupo" && !f.grupoId) c.grupoId = "Escolha o seu grupo.";
      if (!foto) c.foto = "Mande uma foto sua (de rosto).";
      if (!aceite) c.aceite = "Confirme que as informações estão corretas.";
      setCampos(c);
      if (Object.keys(c).length) { setErro("Confira os campos marcados."); return; }
      setEnviando(true);
      try {
        const r = await pub("cadastro.enviar", { codigo, nome: f.nome, email: f.email, telefone: f.telefone, funcao: f.funcao, casaId: f.casaId, grupoId: f.grupoId, dataBatismo: f.dataBatismo, senha: f.senha }, foto.arquivo);
        setFim(r);
      } catch (x) { setErro(x.message); setCampos(x.campos || {}); }
      setEnviando(false);
    }
    const ce = k => campos[k] ? h("small", { className: "txt-perigo", style: { display: "block" } }, campos[k]) : null;
    const caixa = filho => h("div", { className: "autocad-pagina", style: { minHeight: "100vh", display: "flex", alignItems: "flex-start", justifyContent: "center", padding: "24px 16px", background: "var(--fundo)" } },
      h("div", { className: "bloco", style: { width: "100%", maxWidth: 560, padding: 22 } }, filho));
    if (erroCarga) return caixa(h(React.Fragment, null, h("h1", { style: { fontSize: 20 } }, "Cadastro"), h(Aviso, null, erroCarga)));
    if (!d) return caixa(h("p", null, "Carregando…"));
    if (fim) return caixa(h(React.Fragment, null,
      h("h1", { style: { fontSize: 22, marginTop: 0 } }, fim.liberado ? "Acesso liberado!" : "Cadastro recebido"),
      fim.liberado ? h(React.Fragment, null, h("p", null, "Seu acesso ao sistema já está liberado. Entre com o seu e-mail e a senha que você criou. Também mandamos o link para o seu e-mail."),
          h("a", { className: "bt bt-marca", href: fim.link, onClick: () => { try { history.replaceState(null, "", location.pathname); } catch (e) {} } }, "Entrar no sistema"),
          h("p", { className: "cel-sub" }, fim.link))
        : h(React.Fragment, null, h("p", null, "Seu cadastro está ", h("b", null, "aguardando liberação"), " do administrador. Quando for liberado, você recebe um e-mail com o link para entrar."),
          fim.motivos && fim.motivos.length ? h("ul", null, fim.motivos.map((m, i) => h("li", { key: i }, m))) : null,
          h("p", { className: "cel-sub" }, "Se tentar entrar antes, o sistema avisa que o cadastro ainda está aguardando."))));
    const grupos = [...new Set(d.funcoes.map(x => x.depto))];
    const casas = d.casas.filter(c => (!f.grupoId || fn && fn.vinculo !== "grupo" ? true : true) && (!buscaCasa || semAc(c.nome + " " + (c.codigo || "")).indexOf(semAc(buscaCasa)) >= 0));
    return caixa(h(React.Fragment, null,
      h("div", { className: "cel-sub", style: { textTransform: "uppercase", letterSpacing: ".06em", fontWeight: 700 } }, d.organizacao),
      h("h1", { style: { fontSize: 22, margin: "4px 0 6px" } }, "Cadastro no Sistema CCB"),
      h("p", { className: "cel-sub", style: { marginTop: 0 } }, "Preencha com cuidado. Escolha a sua função, o seu departamento e a sua Casa de Oração ou grupo. Funções de Casa de Oração e Manutenção local são liberadas na hora; as demais passam pelo administrador."),
      h(Aviso, null, erro),
      h(Campo, { rotulo: "Nome completo" }, h(Texto, { valor: f.nome, aoMudar: mudar("nome"), autoComplete: "name" })), ce("nome"),
      h("div", { className: "linha-campos" },
        h(Campo, { rotulo: "E-mail (será o seu login)" }, h(Texto, { valor: f.email, aoMudar: mudar("email"), type: "email", inputMode: "email", autoComplete: "email" })),
        h(Campo, { rotulo: "Telefone (com DDD)" }, h(Texto, { valor: f.telefone, aoMudar: mudar("telefone"), inputMode: "tel", autoComplete: "tel" }))), ce("email"), ce("telefone"),
      h(Campo, { rotulo: "Função (departamento)", dica: fn ? (fn.automatico ? "Esta função é liberada na hora, se não houver conflito." : "Esta função é liberada pelo administrador.") : "Escolha a função que você exerce." },
        h("select", { value: f.funcao, onChange: e => setF(p => Object.assign({}, p, { funcao: e.target.value, casaId: "", grupoId: "" })) },
          h("option", { value: "" }, "Escolha…"),
          grupos.map(g => h("optgroup", { key: g, label: g }, d.funcoes.filter(x => x.depto === g).map(x => h("option", { key: x.perfil, value: x.perfil }, x.nome)))))), ce("funcao"),
      fn && fn.vinculo === "casa" ? h(React.Fragment, null,
        h(Campo, { rotulo: "Sua Casa de Oração" },
          h("input", { className: "entrada-texto", placeholder: "Digite para procurar a casa", value: buscaCasa, onChange: e => setBuscaCasa(e.target.value) })),
        h("select", { className: "entrada-texto", size: Math.min(6, Math.max(2, casas.length)), value: f.casaId, onChange: e => mudar("casaId")(e.target.value), "aria-label": "Casa de Oração" },
          casas.map(c => h("option", { key: c.id, value: c.id }, c.nome + (c.codigo ? " (" + c.codigo + ")" : "")))), ce("casaId")) : null,
      fn && fn.vinculo === "grupo" ? h(React.Fragment, null, h(Campo, { rotulo: "Seu grupo" },
        h("select", { value: f.grupoId, onChange: e => mudar("grupoId")(e.target.value) }, h("option", { value: "" }, "Escolha…"), d.grupos.map(g => h("option", { key: g.id, value: g.id }, g.nome)))), ce("grupoId")) : null,
      h(Campo, { rotulo: "Data de batismo" }, h(Texto, { valor: f.dataBatismo, aoMudar: mudar("dataBatismo"), type: "date", max: hoje() })), ce("dataBatismo"),
      h("div", { className: "us-foto" },
        foto ? h("span", { className: "avatar com-foto", style: { width: 76, height: 76 } }, h("img", { src: foto.url, alt: "" })) : h("span", { className: "avatar", style: { width: 76, height: 76 } }, "?"),
        h("div", { className: "us-foto-bts" }, h("b", null, "Sua foto (de rosto)"),
          h("div", { style: { display: "flex", gap: 6, flexWrap: "wrap" } },
            h("label", { className: "bt bt-p" }, "📷 Tirar foto", h("input", { type: "file", accept: "image/*", capture: "user", style: { display: "none" }, onChange: escolherFoto })),
            h("label", { className: "bt bt-p" }, "🖼 Escolher", h("input", { type: "file", accept: "image/*", style: { display: "none" }, onChange: escolherFoto }))))), ce("foto"),
      h("div", { className: "linha-campos" },
        h(Campo, { rotulo: "Crie uma senha" }, h(Senha, { valor: f.senha, aoMudar: mudar("senha"), autoComplete: "new-password" })),
        h(Campo, { rotulo: "Repita a senha" }, h(Senha, { valor: f.senha2, aoMudar: mudar("senha2"), autoComplete: "new-password" }))), ce("senha"), ce("senha2"),
      h("small", { className: "cel-sub" }, "Pelo menos 8 caracteres, com letras e números. A senha é guardada cifrada: ninguém consegue lê-la, nem o administrador."),
      h("label", { className: "check", style: { margin: "12px 0" } }, h("input", { type: "checkbox", checked: aceite, onChange: e => setAceite(e.target.checked) }), " Confirmo que as informações estão corretas."), ce("aceite"),
      h("button", { type: "button", className: "bt bt-marca", style: { width: "100%" }, disabled: enviando, onClick: enviar }, enviando ? "Enviando…" : "Enviar cadastro")));
  }
  K.Autocadastro = Autocadastro;
  K.ehAutocadastro = () => !!codigoDoEndereco();

  /* ================= PEDIDOS DE ACESSO (administrador, em Usuários) ================= */
  function PedidosAcesso({ sessao, aoMudar }) {
    const [d, setD] = useState(null);
    const [link, setLink] = useState(null);
    const [aberto, setAberto] = useState(false);
    const [verLink, setVerLink] = useState(false);
    const [corrigindo, setCorrigindo] = useState(null);
    const [recusando, setRecusando] = useState(null);
    const carregar = () => api("usuarios.autocad.listar").then(setD, () => setD({ itens: [] }));
    useEffect(() => { carregar(); }, []);
    useEffect(() => { if (verLink && !link) api("usuarios.autocad.link").then(setLink, e => K.avisar(e.message, true)); }, [verLink]);
    if (!d || d.semTabela) return null;
    const pend = d.itens.filter(x => x.status === "pendente"), dec = d.itens.filter(x => x.status !== "pendente");
    async function copiar() { try { await navigator.clipboard.writeText(link.url); K.avisar("Link copiado."); } catch (e) { K.avisar("Copie o link: " + link.url); } }
    async function novoLink() { if (await K.confirmar({ titulo: "Gerar um link novo?", texto: "O link atual para de funcionar na hora.", botao: "Gerar link novo" })) api("usuarios.autocad.link_novo").then(setLink, e => K.avisar(e.message, true)); }
    const whats = () => window.open("https://wa.me/?text=" + encodeURIComponent("Faça o seu cadastro no Sistema CCB por este link: " + link.url), "_blank");
    return h("div", { className: "bloco", style: { marginBottom: 12 } },
      h("div", { className: "pa-aviso", style: { margin: 0, border: 0, background: pend.length ? "var(--aviso-f)" : "transparent" } },
        h("b", null, pend.length ? pend.length + (pend.length === 1 ? " pedido de acesso aguardando" : " pedidos de acesso aguardando") : "Pedidos de acesso pelo link"),
        h("span", { style: { flex: 1 } }),
        h("button", { type: "button", className: "bt bt-p", onClick: () => setVerLink(!verLink) }, "Link de cadastro"),
        d.itens.length ? h("button", { type: "button", className: "bt bt-p" + (pend.length ? " bt-marca" : ""), onClick: () => setAberto(!aberto) }, aberto ? "Fechar" : "Ver pedidos") : null),
      verLink ? h("div", { style: { padding: "0 14px 14px" } }, !link ? h("p", { className: "cel-sub" }, "Carregando…") : h(React.Fragment, null,
        h("p", { className: "cel-sub" }, "Mande este link para as pessoas se cadastrarem. Casa de Oração e Manutenção local entram na hora (sem conflito); as outras funções aparecem aqui para você liberar."),
        h("div", { style: { display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" } },
          h("input", { className: "entrada-texto", readOnly: true, value: link.url, style: { flex: "1 1 280px" }, onFocus: e => e.target.select() }),
          h("button", { type: "button", className: "bt bt-p", onClick: copiar }, "Copiar"), h("button", { type: "button", className: "bt bt-p", onClick: whats }, "WhatsApp"),
          h("button", { type: "button", className: "bt bt-p", onClick: novoLink }, "Gerar link novo"),
          h("label", { className: "check", style: { margin: 0 } }, h("input", { type: "checkbox", checked: link.ativo, onChange: e => api("usuarios.autocad.ativo", { ativo: e.target.checked }).then(setLink) }), " Ligado")))) : null,
      aberto ? h("div", { style: { padding: "0 14px 14px" } },
        pend.length ? h("div", { className: "casa-lista" }, pend.map(p => h("div", { key: p.id, className: "casa-item", style: { alignItems: "flex-start" } },
          h("div", { style: { display: "flex", gap: 10 } },
            p.fotoId ? h("a", { href: K.urlAnexo(p.fotoId), target: "_blank", rel: "noopener" }, h("img", { src: K.urlAnexo(p.fotoId), alt: "", style: { width: 56, height: 56, objectFit: "cover", borderRadius: 8 } })) : null,
            h("div", null, h("b", null, p.nome), h("div", { className: "cel-sub" }, p.email + " · " + (p.telefone || "")),
              h("div", null, p.funcao + (p.casaNome ? " · " + p.casaNome : "") + (p.grupoNome && !p.casaNome ? " · " + p.grupoNome : "")),
              h("div", { className: "cel-sub" }, "Batismo: " + dataBR(p.dataBatismo) + " · pedido em " + K.dataHora(p.criadoEm)),
              p.conflitos.length ? h("div", { className: "txt-perigo" }, p.conflitos.map(c => c.texto).join(" · ")) : h("div", { className: "cel-sub" }, p.automatico ? "Sem conflito." : "Função liberada pelo administrador."))),
          h("div", { className: "casa-acoes" },
            h("button", { type: "button", className: "bt bt-p bt-perigo", onClick: () => setRecusando(p) }, "Recusar"),
            h("button", { type: "button", className: "bt bt-p bt-marca", onClick: () => setCorrigindo(p) }, "Conferir e liberar")))))
          : h("p", { className: "cel-sub" }, "Nenhum pedido aguardando."),
        dec.length ? h("details", { style: { marginTop: 10 } }, h("summary", null, "Decididos nos últimos 30 dias (" + dec.length + ")"),
          h("div", { className: "casa-lista" }, dec.map(p => h("div", { key: p.id, className: "casa-item" }, h("div", null, h("b", null, p.nome), h("div", { className: "cel-sub" }, p.funcao + " · " + (p.status === "aprovado" ? "liberado" : "recusado: " + (p.motivo || "")) + " · " + K.dataHora(p.decididoEm) + (p.decididoPor ? " por " + p.decididoPor : " (automático)"))))))) : null) : null,
      corrigindo ? h(CorrigirPedido, { p: corrigindo, funcoes: d.funcoes, aoFechar: () => setCorrigindo(null), aoConcluir: () => { setCorrigindo(null); carregar(); if (aoMudar) aoMudar(); } }) : null,
      recusando ? h(RecusarPedido, { p: recusando, aoFechar: () => setRecusando(null), aoConcluir: () => { setRecusando(null); carregar(); } }) : null);
  }
  function CorrigirPedido({ p, funcoes, aoFechar, aoConcluir }) {
    const [f, setF] = useState({ nome: p.nome, email: p.email, perfil: p.perfil, clienteId: p.clienteId, clienteNome: p.casaNome || "", grupoId: p.grupoId || "" });
    const [grupos, setGrupos] = useState([]);
    const [erro, setErro] = useState(""); const [env, setEnv] = useState(false);
    useEffect(() => { api("clientes.grupos").then(setGrupos, () => {}); }, []);
    const fn = funcoes.find(x => x.perfil === f.perfil) || {};
    const mudar = k => v => setF(x => Object.assign({}, x, { [k]: v }));
    async function liberar() {
      setErro(""); setEnv(true);
      try { await api("usuarios.autocad.aprovar", { id: p.id, nome: f.nome, email: f.email, perfil: f.perfil, clienteId: fn.vinculo === "casa" ? f.clienteId : null, grupoId: fn.vinculo === "grupo" ? Number(f.grupoId) || null : null });
        K.avisar("Acesso liberado. A pessoa recebe o link por e-mail."); aoConcluir(); }
      catch (x) { setErro(x.message); setEnv(false); }
    }
    return h(Painel, { titulo: "Conferir e liberar", sub: "Corrija o que for preciso. A pessoa entra com a senha que ela criou.", aoFechar,
      rodape: [h("button", { key: "c", className: "bt", onClick: aoFechar }, "Cancelar"), h("button", { key: "s", className: "bt bt-marca", disabled: env, onClick: liberar }, env ? "Liberando…" : "Liberar acesso")] },
      h(Aviso, null, erro),
      p.conflitos.length ? h(Aviso, { tipo: "aviso" }, "Conflitos: " + p.conflitos.map(c => c.texto).join(" · ")) : null,
      h(Campo, { rotulo: "Nome" }, h(Texto, { valor: f.nome, aoMudar: mudar("nome") })),
      h(Campo, { rotulo: "E-mail (login)" }, h(Texto, { valor: f.email, aoMudar: mudar("email"), type: "email" })),
      h(Campo, { rotulo: "Função" }, h("select", { value: f.perfil, onChange: e => mudar("perfil")(e.target.value) }, funcoes.map(x => h("option", { key: x.perfil, value: x.perfil }, x.depto + " · " + x.nome)))),
      fn.vinculo === "casa" ? h("div", { className: "campo" }, h("span", null, "Casa de Oração"), K.CRM && K.CRM.EscolheCliente ? h(K.CRM.EscolheCliente, { valor: f.clienteId, rotulo: f.clienteNome,
        aoEscolher: c => setF(x => Object.assign({}, x, { clienteId: c ? c.id : null, clienteNome: c ? c.nome : "" })) }) : null) : null,
      fn.vinculo === "grupo" ? h(Campo, { rotulo: "Grupo" }, h("select", { value: f.grupoId || "", onChange: e => mudar("grupoId")(e.target.value) }, h("option", { value: "" }, "—"), grupos.map(g => h("option", { key: g.id, value: g.id }, g.nome)))) : null);
  }
  function RecusarPedido({ p, aoFechar, aoConcluir }) {
    const [m, setM] = useState(""); const [erro, setErro] = useState("");
    async function recusar() { try { await api("usuarios.autocad.recusar", { id: p.id, motivo: m }); K.avisar("Pedido recusado."); aoConcluir(); } catch (x) { setErro(x.message); } }
    return h(Painel, { titulo: "Recusar o pedido de " + p.nome, aoFechar, rodape: [h("button", { key: "c", className: "bt", onClick: aoFechar }, "Cancelar"), h("button", { key: "s", className: "bt bt-perigo", onClick: recusar }, "Recusar")] },
      h(Aviso, null, erro), h(Campo, { rotulo: "Motivo" }, h("textarea", { rows: 3, value: m, onChange: e => setM(e.target.value) })));
  }
  K.PedidosAcesso = PedidosAcesso;

  /* ================= SEGURANÇA DO TRABALHO ================= */
  function useOpcoesSeg() {
    const [op, setOp] = useState(null);
    useEffect(() => { api("seguranca.opcoes").then(setOp, e => K.avisar(e.message, true)); }, []);
    return op;
  }
  function SelCasa({ op, valor, aoMudar, todas }) {
    if (!op) return null;
    if (op.casas.length === 1 && !todas) return h("div", { className: "entrada-texto sel-casa" }, op.casas[0].nome);
    return h("select", { className: "entrada-texto sel-casa", value: valor || "", onChange: e => aoMudar(e.target.value ? Number(e.target.value) : 0), "aria-label": "Casa de Oração" },
      h("option", { value: "" }, todas ? "Todas as casas (" + op.casas.length + ")" : "Escolha a Casa de Oração…"), op.casas.map(c => h("option", { key: c.id, value: c.id }, c.nome + (c.grupo ? " · " + c.grupo : ""))));
  }

  function Seguranca({ sessao, soEpi }) {
    const op = useOpcoesSeg();
    const podePareceres = K.temPerfil(sessao, "admin", "seguranca", "gestao", "sec_manut", "coord") && !soEpi;
    const abas = (soEpi ? [] : [["vol", "Voluntários e certificados"]]).concat([["ent", "Entregas de EPI"], ["ped", "Pedidos de EPI"]]).concat(podePareceres ? [["par", "Pareceres nos chamados"]] : []);
    const [aba, setAba] = useState(() => { try { return localStorage.getItem("k_seg_aba" + (soEpi ? "_epi" : "")) || abas[0][0]; } catch (e) { return abas[0][0]; } });
    const trocar = a => { setAba(a); try { localStorage.setItem("k_seg_aba" + (soEpi ? "_epi" : ""), a); } catch (e) {} };
    const [casa, setCasa] = useState(0);
    useEffect(() => { if (op && op.casas.length === 1) setCasa(op.casas[0].id); }, [op]);
    const atual = abas.some(a => a[0] === aba) ? aba : abas[0][0];
    const origem = K.temPerfil(sessao, "coord_cns", "orientadora") && !K.temPerfil(sessao, "coord", "seguranca") ? "limpeza" : K.temPerfil(sessao, "coord", "tecnico") && !K.temPerfil(sessao, "seguranca") ? "chamados" : "seguranca";
    if (!op) return h("div", { className: "bloco vazio" }, "Carregando…");
    return h("div", null,
      h("div", { className: "tf-seg seg-abas", role: "tablist" }, abas.map(([k, t]) => h("button", { key: k, type: "button", role: "tab", className: "seg" + (atual === k ? " on" : ""), "aria-selected": atual === k, onClick: () => trocar(k) }, t))),
      atual !== "par" ? h("div", { className: "barra" }, h(SelCasa, { op, valor: casa, aoMudar: setCasa, todas: op.casas.length > 1 }), h("div", { style: { flex: 1 } })) : null,
      atual === "vol" ? h(Voluntarios, { op, casa, sessao }) : null,
      atual === "ent" ? h(EntregasEpi, { op, casa, sessao, origem }) : null,
      atual === "ped" ? h(PedidosEpi, { op, casa, sessao, origem }) : null,
      atual === "par" ? h(Pareceres, null) : null);
  }

  /* ---------- voluntários e certificados ---------- */
  function Voluntarios({ op, casa, sessao }) {
    const [lista, setLista] = useState(null);
    const [busca, setBusca] = useState("");
    const [editando, setEditando] = useState(null);
    const [aberto, setAberto] = useState(null);
    const carregar = () => api("seguranca.vol.listar", { clienteId: casa || null, busca }).then(setLista, e => K.avisar(e.message, true));
    useEffect(() => { const t = setTimeout(carregar, 250); return () => clearTimeout(t); }, [casa, busca]);
    return h("div", null,
      h("div", { className: "barra" },
        h("input", { className: "entrada-texto busca", placeholder: "Buscar voluntário ou função", value: busca, onChange: e => setBusca(e.target.value) }),
        h("div", { style: { flex: 1 } }),
        op.podeEditar ? h("button", { className: "bt bt-marca", onClick: () => setEditando({ clienteId: casa || (op.casas.length === 1 ? op.casas[0].id : null) }) }, "Novo voluntário") : null),
      h("div", { className: "bloco" },
        lista === null ? h("div", { className: "vazio" }, "Carregando…")
        : !lista.length ? h("div", { className: "vazio" }, h("strong", null, "Nenhum voluntário cadastrado."), op.podeEditar ? "Cadastre os voluntários da casa para registrar certificados e entregas de EPI." : "")
        : h("div", { className: "casa-lista", style: { padding: 12 } }, lista.map(v => h("div", { key: v.id, style: { borderBottom: "1px solid var(--linha)", paddingBottom: 8 } },
            h("div", { className: "casa-item", style: { border: 0 } },
              h("div", null, h("b", null, v.nome + (v.ativo ? "" : " (inativo)")), h("div", { className: "cel-sub" }, [v.funcao, v.casaNome, v.telefone, v.temLogin ? "tem login" : "sem login"].filter(Boolean).join(" · "))),
              h("div", { className: "casa-acoes" },
                h("button", { type: "button", className: "bt bt-p", onClick: () => setAberto(aberto === v.id ? null : v.id) }, "Certificados (" + (v.certificados || 0) + ")"),
                op.podeEditar ? h("button", { type: "button", className: "bt bt-leve bt-p", onClick: () => setEditando(v) }, "Editar") : null)),
            aberto === v.id ? h(Certificados, { vol: v, op, aoMudar: carregar }) : null)))),
      editando ? h(FormVoluntario, { v: editando, op, aoFechar: () => setEditando(null), aoSalvar: () => { setEditando(null); carregar(); } }) : null);
  }
  function FormVoluntario({ v, op, aoFechar, aoSalvar }) {
    const novo = !v.id;
    const [f, setF] = useState(Object.assign({ clienteId: null, nome: "", telefone: "", funcao: "", documento: "", dataBatismo: "", usuarioId: null, ativo: true, obs: "" }, v));
    const [usuarios, setUsuarios] = useState([]);
    const [erro, setErro] = useState(""); const [env, setEnv] = useState(false);
    useEffect(() => { if (f.clienteId) api("seguranca.vol.usuarios_da_casa", { clienteId: f.clienteId }).then(setUsuarios, () => setUsuarios([])); }, [f.clienteId]);
    const mudar = k => val => setF(x => Object.assign({}, x, { [k]: val }));
    async function salvar() { setErro(""); setEnv(true); try { await api("seguranca.vol.salvar", f); K.avisar(novo ? "Voluntário cadastrado." : "Alterações salvas."); aoSalvar(); } catch (x) { setErro(x.message); setEnv(false); } }
    async function excluir() { if (await K.confirmar({ titulo: "Excluir " + v.nome + "?", texto: "Os certificados e as entregas continuam no histórico.", botao: "Excluir", perigo: true })) { try { await api("seguranca.vol.excluir", { id: v.id }); aoSalvar(); } catch (x) { setErro(x.message); } } }
    return h(Painel, { titulo: novo ? "Novo voluntário" : v.nome, sub: "Voluntário da Casa de Oração. Pode ou não ter login no sistema.", aoFechar,
      rodape: [!novo ? h("button", { key: "x", className: "bt bt-leve bt-perigo", style: { marginRight: "auto" }, onClick: excluir }, "Excluir") : null, h("button", { key: "c", className: "bt", onClick: aoFechar }, "Cancelar"),
               h("button", { key: "s", className: "bt bt-marca", disabled: env, onClick: salvar }, env ? "Salvando…" : "Salvar")] },
      h(Aviso, null, erro),
      h("div", { className: "campo" }, h("span", null, "Casa de Oração"), h(SelCasa, { op, valor: f.clienteId, aoMudar: mudar("clienteId") })),
      h(Campo, { rotulo: "Nome completo" }, h(Texto, { valor: f.nome, aoMudar: mudar("nome") })),
      h("div", { className: "linha-campos" },
        h(Campo, { rotulo: "Função na casa", dica: "Ex.: eletricista, porteiro, limpeza." }, h(Texto, { valor: f.funcao || "", aoMudar: mudar("funcao") })),
        h(Campo, { rotulo: "Telefone (WhatsApp)" }, h(Texto, { valor: f.telefone || "", aoMudar: mudar("telefone"), inputMode: "tel" }))),
      h("div", { className: "linha-campos" },
        h(Campo, { rotulo: "Documento (RG/CPF)", dica: "Opcional; sai no certificado se preenchido." }, h(Texto, { valor: f.documento || "", aoMudar: mudar("documento") })),
        h(Campo, { rotulo: "Data de batismo" }, h(Texto, { valor: f.dataBatismo || "", aoMudar: mudar("dataBatismo"), type: "date" }))),
      h(Campo, { rotulo: "Login no sistema", dica: "Se o voluntário também tem usuário, ligue aqui." },
        h("select", { value: f.usuarioId || "", onChange: e => mudar("usuarioId")(e.target.value ? Number(e.target.value) : null) }, h("option", { value: "" }, "Sem login"), usuarios.map(u => h("option", { key: u.id, value: u.id }, u.nome)))),
      h("label", { className: "check" }, h("input", { type: "checkbox", checked: !!f.ativo, onChange: e => mudar("ativo")(e.target.checked) }), " Ativo"),
      h(Campo, { rotulo: "Observações" }, h("textarea", { rows: 2, value: f.obs || "", onChange: e => mudar("obs")(e.target.value) })));
  }
  function Certificados({ vol, op, aoMudar }) {
    const [lista, setLista] = useState(null);
    const [editando, setEditando] = useState(null);
    const [assinando, setAssinando] = useState(null);
    const carregar = () => api("seguranca.cert.listar", { voluntarioId: vol.id }).then(setLista, e => K.avisar(e.message, true));
    useEffect(() => { carregar(); }, []);
    async function imprimir(c) { try { const r = await api("seguranca.cert.html", { id: c.id }); abrirHTML(r.html); } catch (x) { K.avisar(x.message, true); } }
    async function whats(c) {
      const w = window.open("", "_blank");
      try { const r = await api("seguranca.cert.link", { id: c.id }); const tel = String(r.telefone || "").replace(/\D/g, "");
        const url = "https://wa.me/" + (tel ? (tel.length <= 11 ? "55" + tel : tel) : "") + "?text=" + encodeURIComponent(r.texto + ": " + r.url);
        if (w) w.location = url; else location.href = url; }
      catch (x) { if (w) w.close(); K.avisar(x.message, true); }
    }
    async function excluir(c) { if (await K.confirmar({ titulo: "Excluir o certificado " + c.treinamento + "?", botao: "Excluir", perigo: true })) { try { await api("seguranca.cert.excluir", { id: c.id }); carregar(); aoMudar(); } catch (x) { K.avisar(x.message, true); } } }
    async function anexar(c, e) { const a = e.target.files && e.target.files[0]; e.target.value = ""; if (!a) return; try { await K.enviarArquivo("seguranca.cert.arquivo", a, { id: c.id }); K.avisar("Arquivo anexado."); carregar(); } catch (x) { K.avisar(x.message, true); } }
    return h("div", { style: { padding: "4px 0 6px 10px", borderLeft: "3px solid var(--marca)", margin: "4px 0 6px" } },
      lista === null ? h("p", { className: "cel-sub" }, "Carregando…") : !lista.length ? h("p", { className: "cel-sub" }, "Nenhum certificado.")
      : lista.map(c => h("div", { key: c.id, className: "casa-item" },
          h("div", null, h("b", null, c.treinamento), h("div", { className: "cel-sub" }, ["realizado em " + dataBR(c.realizadoEm), c.cargaHoraria, c.validoAte ? (c.vencido ? "VENCIDO em " : "válido até ") + dataBR(c.validoAte) : "", c.assinado ? "assinado por " + c.assinadoNome : "sem assinatura"].filter(Boolean).join(" · "))),
          h("div", { className: "casa-acoes" },
            h("button", { type: "button", className: "bt bt-p", onClick: () => imprimir(c) }, "Ver / imprimir"),
            h("button", { type: "button", className: "bt bt-p", onClick: () => whats(c) }, "WhatsApp"),
            c.arquivoId ? h("a", { className: "bt bt-p", href: K.urlAnexo(c.arquivoId), target: "_blank", rel: "noopener" }, "Arquivo") : null,
            op.ehSeguranca ? h(React.Fragment, null,
              h("button", { type: "button", className: "bt bt-p" + (c.assinado ? "" : " bt-marca"), onClick: () => setAssinando(c) }, c.assinado ? "Assinar de novo" : "Assinar"),
              h("label", { className: "bt bt-leve bt-p" }, "Anexar escaneado", h("input", { type: "file", accept: "application/pdf,image/*", style: { display: "none" }, onChange: e => anexar(c, e) })),
              h("button", { type: "button", className: "bt bt-leve bt-p", onClick: () => setEditando(c) }, "Editar"),
              h("button", { type: "button", className: "bt bt-leve bt-p bt-perigo", onClick: () => excluir(c) }, "Excluir")) : null))),
      op.ehSeguranca ? h("button", { type: "button", className: "bt bt-p", style: { marginTop: 6 }, onClick: () => setEditando({ voluntarioId: vol.id }) }, "+ Certificado") : null,
      editando ? h(FormCertificado, { c: editando, vol, op, aoFechar: () => setEditando(null), aoSalvar: () => { setEditando(null); carregar(); aoMudar(); } }) : null,
      assinando ? h(AssinarCertificado, { c: assinando, aoFechar: () => setAssinando(null), aoSalvar: () => { setAssinando(null); carregar(); } }) : null);
  }
  function FormCertificado({ c, vol, op, aoFechar, aoSalvar }) {
    const novo = !c.id;
    const [f, setF] = useState(Object.assign({ treinamento: "", cargaHoraria: "", realizadoEm: hoje(), validoAte: "", instrutor: "", conteudo: "" }, c));
    const [erro, setErro] = useState(""); const [env, setEnv] = useState(false);
    const mudar = k => val => setF(x => Object.assign({}, x, { [k]: val }));
    async function salvar() { setErro(""); setEnv(true); try { await api("seguranca.cert.salvar", Object.assign({}, f, { voluntarioId: vol.id })); K.avisar("Certificado salvo. Falta assinar."); aoSalvar(); } catch (x) { setErro(x.message); setEnv(false); } }
    return h(Painel, { titulo: novo ? "Novo certificado" : "Editar certificado", sub: vol.nome + " · " + (vol.casaNome || ""), aoFechar,
      rodape: [h("button", { key: "c", className: "bt", onClick: aoFechar }, "Cancelar"), h("button", { key: "s", className: "bt bt-marca", disabled: env, onClick: salvar }, env ? "Salvando…" : "Salvar")] },
      h(Aviso, null, erro),
      h(Campo, { rotulo: "Treinamento" }, h("input", { className: "entrada-texto", list: "k-treinamentos", value: f.treinamento, onChange: e => mudar("treinamento")(e.target.value), placeholder: "Ex.: NR 10 — Segurança em instalações elétricas" }),
        h("datalist", { id: "k-treinamentos" }, op.treinamentos.map(t => h("option", { key: t, value: t })))),
      h("div", { className: "linha-campos" },
        h(Campo, { rotulo: "Realizado em" }, h(Texto, { valor: f.realizadoEm || "", aoMudar: mudar("realizadoEm"), type: "date" })),
        h(Campo, { rotulo: "Válido até", dica: "NR 10 e NR 35: reciclagem a cada 2 anos." }, h(Texto, { valor: f.validoAte || "", aoMudar: mudar("validoAte"), type: "date" })),
        h(Campo, { rotulo: "Carga horária" }, h(Texto, { valor: f.cargaHoraria || "", aoMudar: mudar("cargaHoraria"), placeholder: "Ex.: 40 h" }))),
      h(Campo, { rotulo: "Instrutor(a)" }, h(Texto, { valor: f.instrutor || "", aoMudar: mudar("instrutor") })),
      h(Campo, { rotulo: "Conteúdo (opcional)" }, h("textarea", { rows: 3, value: f.conteudo || "", onChange: e => mudar("conteudo")(e.target.value) })));
  }
  function AssinarCertificado({ c, aoFechar, aoSalvar }) {
    const [nome, setNome] = useState((K.sessaoAtual && K.sessaoAtual.usuario.nome) || "");
    const [canvas, setCanvas] = useState(null); const [env, setEnv] = useState(false); const [erro, setErro] = useState("");
    async function salvar() {
      if (!canvas) return setErro("Falta assinar no quadro.");
      setEnv(true);
      try { await K.enviarArquivo("seguranca.cert.assinar", await blobDoQuadro(canvas), { id: c.id, nome }); K.avisar("Certificado assinado."); aoSalvar(); }
      catch (x) { setErro(x.message); setEnv(false); }
    }
    return h(Painel, { titulo: "Assinar certificado", sub: c.treinamento + " · " + (c.voluntarioNome || ""), aoFechar,
      rodape: [h("button", { key: "c", className: "bt", onClick: aoFechar }, "Cancelar"), h("button", { key: "s", className: "bt bt-marca", disabled: env || !canvas, onClick: salvar }, env ? "Salvando…" : "Assinar")] },
      h(Aviso, null, erro),
      h(Campo, { rotulo: "Nome de quem assina (Segurança do Trabalho)" }, h(Texto, { valor: nome, aoMudar: setNome })),
      K.OS && K.OS.QuadroAssinatura ? h(K.OS.QuadroAssinatura, { aoMudar: setCanvas }) : null,
      h("p", { className: "cel-sub" }, "Assinatura eletrônica simples, desenhada com o dedo ou o mouse (sem certificação digital ICP-Brasil)."));
  }

  /* ---------- EPI: pedidos e entregas ---------- */
  function PedidosEpi({ op, casa, sessao, origem }) {
    const [lista, setLista] = useState(null);
    const [novo, setNovo] = useState(false);
    const [entregar, setEntregar] = useState(null);
    const carregar = () => api("seguranca.epi.pedidos", { clienteId: casa || null }).then(setLista, e => K.avisar(e.message, true));
    useEffect(() => { carregar(); }, [casa]);
    async function status(p, st) { try { await api("seguranca.epi.pedido_status", { id: p.id, status: st }); carregar(); } catch (x) { K.avisar(x.message, true); } }
    const cor = { aberto: "os-amarelo", atendido: "os-verde", cancelado: "os-cinza" };
    return h("div", null,
      h("div", { className: "barra" }, h("div", { style: { flex: 1 } }), h("button", { className: "bt bt-marca", onClick: () => setNovo(true) }, "Pedir EPI")),
      h("div", { className: "bloco" }, lista === null ? h("div", { className: "vazio" }, "Carregando…") : !lista.length ? h("div", { className: "vazio" }, "Nenhum pedido de EPI.")
        : h("div", { className: "casa-lista", style: { padding: 12 } }, lista.map(p => h("div", { key: p.id, className: "casa-item" },
            h("div", null, h("b", null, p.item + " × " + p.quantidade + (p.tamanho ? " (tam. " + p.tamanho + ")" : "")), h("div", { className: "cel-sub" }, [p.casaNome, "pedido por " + (p.solicitante || "—"), K.dataHora(p.criadoEm)].join(" · ")), p.motivo ? h("div", { className: "casa-desc" }, p.motivo) : null),
            h("div", { className: "casa-acoes" }, h("span", { className: "selo " + (cor[p.status] || "") }, p.status),
              op.ehSeguranca && p.status === "aberto" ? h(React.Fragment, null,
                h("button", { type: "button", className: "bt bt-p bt-marca", onClick: () => setEntregar(p) }, "Registrar entrega"),
                h("button", { type: "button", className: "bt bt-leve bt-p", onClick: () => status(p, "cancelado") }, "Cancelar")) : null))))),
      novo ? h(FormPedidoEpi, { op, casa, origem, aoFechar: () => setNovo(false), aoSalvar: () => { setNovo(false); carregar(); } }) : null,
      entregar ? h(FormEntregaEpi, { op, pedido: entregar, casa: entregar.clienteId, origem, aoFechar: () => setEntregar(null), aoSalvar: () => { setEntregar(null); carregar(); } }) : null);
  }
  function FormPedidoEpi({ op, casa, origem, aoFechar, aoSalvar }) {
    const [f, setF] = useState({ clienteId: casa || (op.casas.length === 1 ? op.casas[0].id : null), item: "", tamanho: "", quantidade: "1", motivo: "" });
    const [erro, setErro] = useState(""); const [env, setEnv] = useState(false);
    const mudar = k => v => setF(x => Object.assign({}, x, { [k]: v }));
    async function salvar() { setErro(""); setEnv(true); try { await api("seguranca.epi.pedir", Object.assign({}, f, { quantidade: Number(f.quantidade), origem })); K.avisar("Pedido de EPI enviado à Segurança do Trabalho."); aoSalvar(); } catch (x) { setErro(x.message); setEnv(false); } }
    return h(Painel, { titulo: "Pedir EPI", sub: "Vai para a Segurança do Trabalho.", aoFechar,
      rodape: [h("button", { key: "c", className: "bt", onClick: aoFechar }, "Cancelar"), h("button", { key: "s", className: "bt bt-marca", disabled: env, onClick: salvar }, env ? "Enviando…" : "Enviar pedido")] },
      h(Aviso, null, erro),
      h("div", { className: "campo" }, h("span", null, "Casa de Oração"), h(SelCasa, { op, valor: f.clienteId, aoMudar: mudar("clienteId") })),
      h(Campo, { rotulo: "EPI" }, h("select", { value: f.item, onChange: e => mudar("item")(e.target.value) }, h("option", { value: "" }, "Escolha…"), op.itensEpi.map(i => h("option", { key: i, value: i }, i)))),
      h("div", { className: "linha-campos" },
        h(Campo, { rotulo: "Tamanho" }, h(Texto, { valor: f.tamanho, aoMudar: mudar("tamanho"), placeholder: "Ex.: M, 42" })),
        h(Campo, { rotulo: "Quantidade" }, h(Texto, { valor: f.quantidade, aoMudar: v => mudar("quantidade")(v.replace(/\D/g, "").slice(0, 3)), inputMode: "numeric" }))),
      h(Campo, { rotulo: "Motivo / para quem" }, h("textarea", { rows: 2, value: f.motivo, onChange: e => mudar("motivo")(e.target.value) })));
  }
  function EntregasEpi({ op, casa, sessao, origem }) {
    const [lista, setLista] = useState(null);
    const [nova, setNova] = useState(false);
    const pode = K.temPerfil(sessao, "admin", "seguranca", "gestao", "sec_manut", "coord", "coord_cns", "orientadora", "tecnico");
    const carregar = () => api("seguranca.epi.entregas", { clienteId: casa || null }).then(setLista, e => K.avisar(e.message, true));
    useEffect(() => { carregar(); }, [casa]);
    async function excluir(e) { if (await K.confirmar({ titulo: "Excluir esta entrega?", botao: "Excluir", perigo: true })) { try { await api("seguranca.epi.entrega_excluir", { id: e.id }); carregar(); } catch (x) { K.avisar(x.message, true); } } }
    const ORIG = { seguranca: "Segurança do Trabalho", chamados: "Manutenção", limpeza: "CNS Limpeza" };
    return h("div", null,
      h("div", { className: "barra" }, h("span", { className: "cel-sub" }, "Lista única de entregas: a mesma vista pela Segurança do Trabalho, pela Manutenção e pelo CNS Limpeza."), h("div", { style: { flex: 1 } }),
        pode ? h("button", { className: "bt bt-marca", onClick: () => setNova(true) }, "Registrar entrega") : null),
      h("div", { className: "bloco" }, lista === null ? h("div", { className: "vazio" }, "Carregando…") : !lista.length ? h("div", { className: "vazio" }, "Nenhuma entrega de EPI registrada.")
        : h("div", { className: "tabela-caixa" }, h("table", { className: "tabela" },
            h("thead", null, h("tr", null, h("th", null, "Data"), h("th", null, "Quem recebeu"), h("th", null, "EPI"), h("th", null, "CA"), h("th", null, "Casa"), h("th", null, "Assinatura"), h("th", { className: "acoes" }))),
            h("tbody", null, lista.map(e => h("tr", { key: e.id },
              h("td", null, dataBR(e.entregueEm)), h("td", null, e.pessoa, h("div", { className: "cel-sub" }, "por " + (e.registradoPor || "—") + " · " + (ORIG[e.origem] || e.origem))),
              h("td", null, e.item + " × " + e.quantidade + (e.tamanho ? " (" + e.tamanho + ")" : "")), h("td", null, e.ca || "—"), h("td", null, e.casaNome),
              h("td", null, e.assinaturaId ? h("a", { href: K.urlAnexo(e.assinaturaId), target: "_blank", rel: "noopener" }, h("img", { src: K.urlAnexo(e.assinaturaId), alt: "Assinatura", style: { height: 32, background: "#fff" } })) : "—"),
              h("td", { className: "acoes" }, op.ehSeguranca ? h("button", { type: "button", className: "bt bt-leve bt-p bt-perigo", onClick: () => excluir(e) }, "Excluir") : null))))))),
      nova ? h(FormEntregaEpi, { op, casa, origem, aoFechar: () => setNova(false), aoSalvar: () => { setNova(false); carregar(); } }) : null);
  }
  function FormEntregaEpi({ op, casa, pedido, origem, aoFechar, aoSalvar }) {
    const [f, setF] = useState({ clienteId: casa || (op.casas.length === 1 ? op.casas[0].id : null), voluntarioId: null, pessoa: "", item: pedido ? pedido.item : "", tamanho: pedido ? pedido.tamanho || "" : "",
      quantidade: String(pedido ? pedido.quantidade : 1), ca: "", entregueEm: hoje() });
    const [vols, setVols] = useState([]);
    const [canvas, setCanvas] = useState(null);
    const [erro, setErro] = useState(""); const [env, setEnv] = useState(false);
    useEffect(() => { if (f.clienteId) api("seguranca.vol.listar", { clienteId: f.clienteId }).then(l => setVols(l.filter(v => v.ativo)), () => setVols([])); }, [f.clienteId]);
    const mudar = k => v => setF(x => Object.assign({}, x, { [k]: v }));
    async function salvar() {
      setErro("");
      if (!canvas) return setErro("Falta a assinatura de quem recebeu.");
      setEnv(true);
      try { await K.enviarArquivo("seguranca.epi.entregar", await blobDoQuadro(canvas), Object.assign({}, f, { voluntarioId: f.voluntarioId || "", pedidoId: pedido ? pedido.id : "", origem }));
        K.avisar("Entrega de EPI registrada."); aoSalvar(); }
      catch (x) { setErro(x.message); setEnv(false); }
    }
    return h(Painel, { titulo: "Registrar entrega de EPI", sub: "Quem recebe assina na tela.", aoFechar,
      rodape: [h("button", { key: "c", className: "bt", onClick: aoFechar }, "Cancelar"), h("button", { key: "s", className: "bt bt-marca", disabled: env, onClick: salvar }, env ? "Salvando…" : "Registrar entrega")] },
      h(Aviso, null, erro),
      h("div", { className: "campo" }, h("span", null, "Casa de Oração"), h(SelCasa, { op, valor: f.clienteId, aoMudar: v => setF(x => Object.assign({}, x, { clienteId: v, voluntarioId: null })) })),
      h(Campo, { rotulo: "Quem recebeu (voluntário)" }, h("select", { value: f.voluntarioId || "", onChange: e => { const id = e.target.value ? Number(e.target.value) : null; const v = vols.find(x => x.id === id); setF(x => Object.assign({}, x, { voluntarioId: id, pessoa: v ? v.nome : x.pessoa })); } },
        h("option", { value: "" }, vols.length ? "Outra pessoa (escreva abaixo)" : "Nenhum voluntário cadastrado nesta casa"), vols.map(v => h("option", { key: v.id, value: v.id }, v.nome + (v.funcao ? " · " + v.funcao : ""))))),
      !f.voluntarioId ? h(Campo, { rotulo: "Nome de quem recebeu" }, h(Texto, { valor: f.pessoa, aoMudar: mudar("pessoa") })) : null,
      h(Campo, { rotulo: "EPI" }, h("select", { value: f.item, onChange: e => mudar("item")(e.target.value) }, h("option", { value: "" }, "Escolha…"), op.itensEpi.map(i => h("option", { key: i, value: i }, i)),
        f.item && op.itensEpi.indexOf(f.item) < 0 ? h("option", { value: f.item }, f.item) : null)),
      h("div", { className: "linha-campos" },
        h(Campo, { rotulo: "Tamanho" }, h(Texto, { valor: f.tamanho, aoMudar: mudar("tamanho") })),
        h(Campo, { rotulo: "Quantidade" }, h(Texto, { valor: f.quantidade, aoMudar: v => mudar("quantidade")(v.replace(/\D/g, "").slice(0, 3)), inputMode: "numeric" })),
        h(Campo, { rotulo: "Nº do CA" }, h(Texto, { valor: f.ca, aoMudar: mudar("ca"), inputMode: "numeric" })),
        h(Campo, { rotulo: "Data" }, h(Texto, { valor: f.entregueEm, aoMudar: mudar("entregueEm"), type: "date" }))),
      h("div", { className: "campo" }, h("span", null, "Assinatura de quem recebeu"), K.OS && K.OS.QuadroAssinatura ? h(K.OS.QuadroAssinatura, { aoMudar: setCanvas }) : null));
  }

  /* ---------- pareceres ---------- */
  function Pareceres() {
    const [lista, setLista] = useState(null);
    useEffect(() => { api("seguranca.pareceres").then(setLista, e => K.avisar(e.message, true)); }, []);
    const abrir = id => { location.hash = "#/abrir/chamado/" + id; };
    return h("div", { className: "bloco" },
      h("div", { className: "bloco-cab" }, h("h2", null, "Chamados que pedem a Segurança do Trabalho"), h("p", null, "O parecer e a designação dos técnicos ficam dentro de cada chamado. Toque para abrir.")),
      lista === null ? h("div", { className: "vazio" }, "Carregando…") : !lista.length ? h("div", { className: "vazio" }, "Nenhum chamado com Segurança do Trabalho.")
      : h("div", { className: "casa-lista", style: { padding: 12 } }, lista.map(c => h("div", { key: c.id, className: "casa-item" },
          h("div", null, h("b", null, "Chamado " + c.numero + " · " + (c.tipoServico || "")), h("div", { className: "cel-sub" }, [c.casaNome, c.status, c.designados ? "designado(s): " + c.designados : "sem técnico designado"].join(" · "))),
          h("div", { className: "casa-acoes" },
            h("span", { className: "selo " + (c.pendente ? "os-amarelo" : c.parecer === "favoravel" ? "os-verde" : c.parecer === "desfavoravel" ? "os-rosa" : "os-cinza") },
              c.pendente ? "Aguardando parecer" : c.parecer === "favoravel" ? "Favorável" : c.parecer === "desfavoravel" ? "Desfavorável" : "Sem parecer"),
            c.meu ? h("span", { className: "selo os-azul" }, "Designado a você") : null,
            h("button", { type: "button", className: "bt bt-p", onClick: () => abrir(c.id) }, "Abrir"))))));
  }

  /* ================= SECRETARIA DO SETOR ================= */
  function ItemPub({ p, podeEditar, aoEditar, aoExcluir }) {
    return h("div", { className: "dest-item " + p.tipo },
      h("div", { className: "dest-data" }, p.tipoNome + (p.data ? " · " + diaSemana(p.data) + ", " + dataBR(p.data) : "") + (p.hora ? " às " + p.hora : "")),
      h("h3", null, p.titulo),
      p.local ? h("div", { className: "cel-sub" }, "📍 " + p.local) : null,
      p.texto ? h("p", { style: { margin: "6px 0 0", whiteSpace: "pre-line" } }, p.texto) : null,
      podeEditar ? h("div", { style: { display: "flex", gap: 6, justifyContent: "flex-end", marginTop: 6 } },
        h("button", { type: "button", className: "bt bt-leve bt-p", onClick: aoEditar }, "Editar"), h("button", { type: "button", className: "bt bt-leve bt-p bt-perigo", onClick: aoExcluir }, "Excluir")) : null);
  }
  function Secretaria({ sessao }) {
    const [aba, setAba] = useState("agenda");
    const [d, setD] = useState(null);
    const [docs, setDocs] = useState(null);
    const [editando, setEditando] = useState(null);
    const [enviandoDoc, setEnviandoDoc] = useState(false);
    const carregar = () => api("secretaria.listar").then(setD, e => K.avisar(e.message, true));
    const carregarDocs = () => api("secretaria.doc.listar").then(setDocs, e => K.avisar(e.message, true));
    useEffect(() => { carregar(); carregarDocs(); }, []);
    async function excluir(p) { if (await K.confirmar({ titulo: "Excluir \"" + p.titulo + "\"?", botao: "Excluir", perigo: true })) { try { await api("secretaria.excluir", { id: p.id }); carregar(); } catch (x) { K.avisar(x.message, true); } } }
    async function excluirDoc(x) { if (await K.confirmar({ titulo: "Excluir o documento \"" + x.titulo + "\"?", botao: "Excluir", perigo: true })) { try { await api("secretaria.doc.excluir", { id: x.id }); carregarDocs(); } catch (e) { K.avisar(e.message, true); } } }
    const cats = docs ? [...new Set(docs.itens.map(x => x.categoria || "Outros"))] : [];
    return h("div", null,
      h("div", { className: "tf-seg seg-abas", role: "tablist" },
        h("button", { type: "button", role: "tab", className: "seg" + (aba === "agenda" ? " on" : ""), onClick: () => setAba("agenda") }, "Eventos e reuniões"),
        h("button", { type: "button", role: "tab", className: "seg" + (aba === "docs" ? " on" : ""), onClick: () => setAba("docs") }, "Documentos")),
      aba === "agenda" ? h("div", null,
        d && d.podePublicar ? h("div", { className: "barra" }, h("div", { style: { flex: 1 } }), h("button", { className: "bt bt-marca", onClick: () => setEditando({}) }, "Nova publicação")) : null,
        !d ? h("div", { className: "bloco vazio" }, "Carregando…") : h(React.Fragment, null,
          h("div", { className: "bloco" }, h("div", { className: "bloco-cab" }, h("h2", null, "Próximos"), h("p", null, "Aparecem em destaque toda vez que alguém abre o sistema.")),
            h("div", { className: "bloco-corpo" }, d.proximos.length ? h("div", { className: "dest-lista" }, d.proximos.map(p => h(ItemPub, { key: p.id, p, podeEditar: d.podePublicar, aoEditar: () => setEditando(p), aoExcluir: () => excluir(p) })))
              : h("p", { className: "cel-sub" }, "Nenhum evento ou reunião marcado."))),
          d.passados.length ? h("div", { className: "bloco", style: { marginTop: 12 } }, h("div", { className: "bloco-cab" }, h("h2", null, "Já aconteceram")),
            h("div", { className: "bloco-corpo" }, h("div", { className: "dest-lista" }, d.passados.map(p => h(ItemPub, { key: p.id, p, podeEditar: d.podePublicar, aoEditar: () => setEditando(p), aoExcluir: () => excluir(p) }))))) : null)) : null,
      aba === "docs" ? h("div", null,
        docs && docs.podeEnviar ? h("div", { className: "barra" }, h("div", { style: { flex: 1 } }), h("button", { className: "bt bt-marca", onClick: () => setEnviandoDoc(true) }, "Enviar documento")) : null,
        h("div", { className: "bloco" }, !docs ? h("div", { className: "vazio" }, "Carregando…") : !docs.itens.length ? h("div", { className: "vazio" }, "Nenhum documento ainda.")
          : h("div", { className: "bloco-corpo" }, cats.map(c => h("div", { key: c }, h("div", { className: "secao-titulo" }, c),
              h("div", { className: "casa-lista" }, docs.itens.filter(x => (x.categoria || "Outros") === c).map(x => h("div", { key: x.id, className: "casa-item" },
                h("div", null, h("a", { href: K.urlAnexo(x.anexoId), target: "_blank", rel: "noopener" }, h("b", null, x.titulo)), h("div", { className: "cel-sub" }, (x.nome || "") + " · " + (x.por || "—") + " · " + K.dataHora(x.em))),
                docs.podeEnviar ? h("button", { type: "button", className: "bt bt-leve bt-p bt-perigo", onClick: () => excluirDoc(x) }, "Excluir") : null)))))))) : null,
      editando ? h(FormPublicacao, { p: editando, aoFechar: () => setEditando(null), aoSalvar: () => { setEditando(null); carregar(); } }) : null,
      enviandoDoc ? h(FormDocumento, { cats, aoFechar: () => setEnviandoDoc(false), aoSalvar: () => { setEnviandoDoc(false); carregarDocs(); } }) : null);
  }
  function FormPublicacao({ p, aoFechar, aoSalvar }) {
    const novo = !p.id;
    const [f, setF] = useState(Object.assign({ tipo: "evento", titulo: "", texto: "", data: "", hora: "", local: "", destaqueAte: "" }, p));
    const [erro, setErro] = useState(""); const [env, setEnv] = useState(false);
    const mudar = k => v => setF(x => Object.assign({}, x, { [k]: v }));
    async function salvar() { setErro(""); setEnv(true); try { await api("secretaria.salvar", f); K.avisar("Publicado."); aoSalvar(); } catch (x) { setErro(x.message); setEnv(false); } }
    return h(Painel, { titulo: novo ? "Nova publicação" : "Editar publicação", sub: "Todos os usuários veem. Fica em destaque até a data do evento (ou até a data de destaque).", aoFechar,
      rodape: [h("button", { key: "c", className: "bt", onClick: aoFechar }, "Cancelar"), h("button", { key: "s", className: "bt bt-marca", disabled: env, onClick: salvar }, env ? "Salvando…" : "Publicar")] },
      h(Aviso, null, erro),
      h(Campo, { rotulo: "Tipo" }, h("select", { value: f.tipo, onChange: e => mudar("tipo")(e.target.value) }, h("option", { value: "evento" }, "Evento"), h("option", { value: "reuniao" }, "Reunião"), h("option", { value: "aviso" }, "Aviso"))),
      h(Campo, { rotulo: "Título" }, h(Texto, { valor: f.titulo, aoMudar: mudar("titulo"), placeholder: "Ex.: Batismo — Casa de Oração Central" })),
      h("div", { className: "linha-campos" },
        h(Campo, { rotulo: "Data" }, h(Texto, { valor: f.data || "", aoMudar: mudar("data"), type: "date" })),
        h(Campo, { rotulo: "Horário" }, h(Texto, { valor: f.hora || "", aoMudar: mudar("hora"), type: "time" })),
        h(Campo, { rotulo: "Destacar até", dica: "Opcional (para avisos)." }, h(Texto, { valor: f.destaqueAte || "", aoMudar: mudar("destaqueAte"), type: "date" }))),
      h(Campo, { rotulo: "Local" }, h(Texto, { valor: f.local || "", aoMudar: mudar("local") })),
      h(Campo, { rotulo: "Texto" }, h("textarea", { rows: 4, value: f.texto || "", onChange: e => mudar("texto")(e.target.value) })));
  }
  function FormDocumento({ cats, aoFechar, aoSalvar }) {
    const [f, setF] = useState({ titulo: "", categoria: "" });
    const [arq, setArq] = useState(null);
    const [erro, setErro] = useState(""); const [env, setEnv] = useState(false);
    async function salvar() {
      setErro(""); if (!arq) return setErro("Escolha o arquivo.");
      setEnv(true);
      try { await K.enviarArquivo("secretaria.doc.enviar", arq, f); K.avisar("Documento enviado."); aoSalvar(); } catch (x) { setErro(x.message); setEnv(false); }
    }
    return h(Painel, { titulo: "Enviar documento", sub: "Todos os usuários poderão consultar.", aoFechar,
      rodape: [h("button", { key: "c", className: "bt", onClick: aoFechar }, "Cancelar"), h("button", { key: "s", className: "bt bt-marca", disabled: env, onClick: salvar }, env ? "Enviando…" : "Enviar")] },
      h(Aviso, null, erro),
      h(Campo, { rotulo: "Título" }, h(Texto, { valor: f.titulo, aoMudar: v => setF(x => Object.assign({}, x, { titulo: v })), placeholder: "Ex.: Lista de batismos — novembro" })),
      h(Campo, { rotulo: "Categoria" }, h("input", { className: "entrada-texto", list: "k-cats-doc", value: f.categoria, onChange: e => setF(x => Object.assign({}, x, { categoria: e.target.value })), placeholder: "Ex.: Batismos, Reuniões, Comunicados" }),
        h("datalist", { id: "k-cats-doc" }, ["Batismos", "Reuniões", "Comunicados", "Santa Ceia"].concat(cats).filter((x, i, a) => a.indexOf(x) === i).map(c => h("option", { key: c, value: c })))),
      h(Campo, { rotulo: "Arquivo (PDF, Word, Excel ou foto)" }, h("input", { type: "file", accept: ".pdf,.doc,.docx,.xls,.xlsx,.odt,image/*", onChange: e => setArq(e.target.files && e.target.files[0] || null) })));
  }

  /* destaques da Secretaria: aparecem toda vez que o sistema abre (uma vez por abertura) */
  function DestaquesAbertura() {
    const [l, setL] = useState(null);
    useEffect(() => { api("secretaria.destaques").then(setL, () => setL([])); }, []);
    if (!l || !l.length) return null;
    return h(Painel, { titulo: "Agenda da Secretaria", sub: "Eventos e reuniões em destaque.", aoFechar: () => setL([]),
      rodape: [h("button", { key: "s", className: "bt bt-marca", onClick: () => { setL([]); } }, "Entendi")] },
      h("div", { className: "dest-lista" }, l.map(p => h(ItemPub, { key: p.id, p }))));
  }
  K.DestaquesAbertura = DestaquesAbertura;

  K.modulos = K.modulos || {};
  K.modulos.seguranca = { titulo: "Segurança do Trabalho", icone: "chave", grupo: "Segurança do Trabalho", Tela: Seguranca,
    perfis: ["admin", "seguranca", "gestao", "sec_manut", "coord", "coord_cns", "orientadora", "tecnico", "escrita", "cliente", "procurador"] };
  K.modulos.epi = { titulo: "Entrega de EPI", icone: "tarefas", grupo: "Manutenção", Tela: p => h(Seguranca, Object.assign({}, p, { soEpi: true })),
    perfis: ["admin", "gestao", "sec_manut", "coord", "coord_cns", "orientadora", "tecnico"] };
  K.modulos.secretaria = { titulo: "Secretaria do Setor", icone: "calendario", grupo: "Secretaria", Tela: Secretaria };
})();
