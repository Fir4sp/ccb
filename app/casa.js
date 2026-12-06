/* =====================================================================
   CCB v2 — app/casa.js  ·  Área da Casa de Oração (perfil "cliente")
   A casa pede manutenção (vira chamado "Falta orçamento" para a Coordenação),
   acompanha os chamados, vê os relatórios das visitas do CNS e dos atendimentos,
   e vai para o pedido de limpeza.
   ===================================================================== */
(function () {
  "use strict";
  const { h, api, Campo, Aviso } = K;
  const { useState, useEffect } = React;
  const dataBR = s => s ? String(s).slice(0, 10).split("-").reverse().join("/") : "—";
  const COR_CH = { "Falta orçamento": "os-cinza", "Aguardando aprovação": "os-amarelo", "Aprovado": "os-azul", "Em Andamento": "os-azul", "Concluído": "os-verde", "Não Aprovado": "os-rosa", "Cancelado": "os-cinza" };
  /* CCB v2.1: onde o chamado está parado (a casa acompanha sem alterar) */
  const ONDE = { "Falta orçamento": "Com a Manutenção local da casa (preparando o pedido)", "Aguardando aprovação": "Com o Apoio / a Gestão da Manutenção para aprovação",
    "Aprovado": "Aprovado — aguardando a execução", "Em Andamento": "Em execução pela Manutenção local", "Concluído": "Encerrado", "Não Aprovado": "Não aprovado", "Cancelado": "Cancelado" };
  const COR_OS = { "Concluída": "os-verde", "Cancelada": "os-cinza", "Serviço finalizado": "os-verde" };

  function AreaCasa({ sessao, ir }) {
    const [casa, setCasa] = useState(0);
    const [d, setD] = useState(null);
    const [erro, setErro] = useState("");
    const [f, setF] = useState({ tipoServico: "", necessidade: "", comQuemFalar: "" });
    const [enviando, setEnviando] = useState(false);
    const [errForm, setErrForm] = useState("");
    const [anexosDe, setAnexosDe] = useState(null);   /* CCB v2.1 */
    const [pendentes, setPendentes] = useState([]);   /* CCB v2.1.1: fotos e arquivos junto com o pedido */
    function carregar() { api("chamados.casa.resumo", { clienteId: casa }).then(r => { setD(r); setErro(""); }, e => setErro(e.message)); }
    useEffect(carregar, [casa]); // eslint-disable-line
    if (erro && !d) return h("div", { className: "bloco vazio" }, h(Aviso, null, erro), h("button", { className: "bt", onClick: carregar }, "Tentar de novo"));
    if (!d) return h("div", { className: "bloco vazio" }, "Carregando…");
    if (!d.casas.length) return h("div", { className: "bloco vazio" }, h("strong", null, "Seu usuário ainda não está ligado a uma Casa de Oração."), "Peça ao administrador para ajustar o seu cadastro.");
    const varias = d.casas.length > 1;
    const mudar = k => v => setF(p => Object.assign({}, p, { [k]: v }));
    const pdf = id => K.OS && K.OS.relatorioDaOS ? K.OS.relatorioDaOS(id, sessao) : null;
    const abertos = d.chamados.filter(c => ["Concluído", "Não Aprovado", "Cancelado"].indexOf(c.status) < 0).length;
    async function pedir() {
      setErrForm("");
      const cli = casa || (varias ? 0 : d.casas[0].id);
      if (!cli) return setErrForm("Escolha a Casa de Oração no alto da tela.");
      if (!f.tipoServico) return setErrForm("Escolha o tipo de serviço.");
      if (f.necessidade.trim().length < 5) return setErrForm("Descreva o que está acontecendo.");
      setEnviando(true);
      try { const r = await api("chamados.casa.abrir", Object.assign({ clienteId: cli }, f));
        if (pendentes.length && K.enviarPendentes) await K.enviarPendentes(r.id, pendentes);
        K.avisar("Pedido enviado: chamado " + r.numero + "."); setF({ tipoServico: "", necessidade: "", comQuemFalar: "" }); setPendentes([]); carregar(); }
      catch (x) { setErrForm(x.message); }
      setEnviando(false);
    }
    const kpi = (t, v, pe) => h("div", { className: "kpi" }, h("div", { className: "kpi-t" }, t), h("div", { className: "kpi-v" }, v), pe ? h("div", { className: "cel-sub" }, pe) : null);
    const listaOS = (l, vazio) => l.length ? h("div", { className: "casa-lista" }, l.map(o => h("div", { key: o.id, className: "casa-item" },
        h("div", null, h("b", null, (o.numero.indexOf("V-") === 0 ? "Visita " : "OS ") + o.numero + (o.tipoServico ? " · " + o.tipoServico : "")),
          h("div", { className: "cel-sub" }, [dataBR(o.finalizadoEm || o.data), varias && !casa ? o.clienteNome : ""].filter(Boolean).join(" · "))),
        h("div", { className: "casa-acoes" }, h("span", { className: "selo " + (COR_OS[o.status] || "os-azul") }, o.status),
          h("button", { type: "button", className: "bt bt-p", onClick: () => pdf(o.id) }, "Relatório PDF")))))
      : h("p", { className: "cel-sub" }, vazio);

    return h("div", { className: "casa" },
      h("div", { className: "casa-topo" },
        h("small", null, "ÁREA DA CASA DE ORAÇÃO"),
        varias ? h("select", { className: "entrada-texto", value: casa, onChange: e => setCasa(+e.target.value), "aria-label": "Casa de Oração" },
          h("option", { value: 0 }, "Todas as minhas casas (" + d.casas.length + ")"), d.casas.map(c => h("option", { key: c.id, value: c.id }, c.nome)))
          : h("h1", null, d.casas[0].nome),
        !varias ? h("div", { className: "cel-sub" }, [d.casas[0].codigo, d.casas[0].grupo, d.casas[0].endereco].filter(Boolean).join(" · ")) : null),
      h("div", { className: "kpis" },
        kpi("Chamados em aberto", String(abertos)),
        kpi("Visitas do CNS", String(d.visitas.length), "últimas registradas"),
        kpi("Atendimentos de manutenção", String(d.atendimentos.length))),

      h("div", { className: "casa-duas" },
        d.podeAbrir === false ? null : h("div", { className: "bloco" },
          h("div", { className: "bloco-cab" }, h("h2", null, "Pedir manutenção"), h("p", null, "Vai para o Apoio da Manutenção como um chamado. Você acompanha logo abaixo.")),
          h("div", { className: "bloco-corpo" },
            h(Aviso, null, errForm),
            h(Campo, { rotulo: "Tipo de serviço" }, h("select", { value: f.tipoServico, onChange: e => mudar("tipoServico")(e.target.value) },
              h("option", { value: "" }, "Escolha…"), d.tipos.map(t => h("option", { key: t, value: t }, t)))),
            h(Campo, { rotulo: "O que está acontecendo?" }, h("textarea", { rows: 4, value: f.necessidade, placeholder: "ex.: tomada do salão sem energia; vazamento na pia da cozinha…", onChange: e => mudar("necessidade")(e.target.value) })),
            h(Campo, { rotulo: "Com quem falar na casa (nome e telefone)" }, h("input", { className: "entrada-texto", value: f.comQuemFalar, maxLength: 150, onChange: e => mudar("comQuemFalar")(e.target.value) })),
            K.AnexosPendentes ? h(K.AnexosPendentes, { lista: pendentes, setLista: setPendentes }) : null,
            h("div", { style: { textAlign: "right" } }, h("button", { type: "button", className: "bt bt-marca", disabled: enviando, onClick: pedir }, enviando ? "Enviando…" : "Enviar pedido")))),
        !K.temPerfil(sessao, "cliente", "escrita") ? null : h("div", { className: "bloco" },
          h("div", { className: "bloco-cab" }, h("h2", null, "Material de limpeza"), h("p", null, "Pedido do mês do CNS Limpeza.")),
          h("div", { className: "bloco-corpo" },
            h("p", null, "Faça o pedido, acompanhe a análise e confirme o recebimento."),
            h("button", { type: "button", className: "bt bt-marca", onClick: () => ir("limpeza") }, "Abrir pedido de limpeza")))),

      h("div", { className: "bloco" },
        h("div", { className: "bloco-cab" }, h("h2", null, "Chamados de manutenção"), h("p", null, "Status de cada pedido de manutenção da casa.")),
        h("div", { className: "bloco-corpo" }, d.chamados.length ? h("div", { className: "casa-lista" }, d.chamados.map(c => h("div", { key: c.id, className: "casa-item" },
            h("div", null, h("b", null, "Chamado " + c.numero + (c.tipoServico ? " · " + c.tipoServico : "")),
              h("div", { className: "cel-sub" }, ["aberto em " + dataBR(c.abertoEm), c.fechadoEm ? "encerrado em " + dataBR(c.fechadoEm) : "", varias && !casa ? c.clienteNome : ""].filter(Boolean).join(" · ")),
              c.descricao ? h("div", { className: "casa-desc" }, c.descricao.length > 180 ? c.descricao.slice(0, 180) + "…" : c.descricao) : null,
              h("div", { className: "cel-sub casa-onde" }, "Onde está: " + (ONDE[c.status] || c.status))),
            h("div", { className: "casa-acoes" }, h("span", { className: "selo " + (COR_CH[c.status] || "os-cinza") }, c.status),
              K.AnexosChamado ? h("button", { type: "button", className: "bt bt-p", onClick: () => setAnexosDe(c) }, "Fotos e arquivos") : null))))
          : h("p", { className: "cel-sub" }, "Nenhum chamado ainda."))),

      h("div", { className: "casa-duas" },
        h("div", { className: "bloco" }, h("div", { className: "bloco-cab" }, h("h2", null, "Visitas do CNS Limpeza")),
          h("div", { className: "bloco-corpo" }, listaOS(d.visitas, "Nenhuma visita registrada."))),
        h("div", { className: "bloco" }, h("div", { className: "bloco-cab" }, h("h2", null, "Atendimentos de manutenção")),
          h("div", { className: "bloco-corpo" }, listaOS(d.atendimentos, "Nenhum atendimento registrado.")))),
      anexosDe ? h(K.Painel, { titulo: "Chamado " + anexosDe.numero + " · fotos e arquivos", aoFechar: () => setAnexosDe(null) },
        h(K.AnexosChamado, { chamadoId: anexosDe.id, sessao })) : null);
  }

  K.modulos = K.modulos || {};
  K.modulos.casa = { titulo: "Minha Casa de Oração", icone: "empresas", perfis: ["cliente", "escrita", "tecnico"], grupo: "Casa de Oração", Tela: AreaCasa };
})();
