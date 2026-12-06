/* =====================================================================
   Sistema CCB v2.1 — app/ccb21.js
   Peças novas da lapidação (dez/2026):
   · anexos do chamado (fotos do problema e arquivos de orçamento)
   (as telas de Segurança do Trabalho, Secretaria e autocadastro ficam em ccb21b.js)
   ===================================================================== */
(function () {
  "use strict";
  const { h, api, Aviso } = K;
  const { useState, useEffect } = React;
  const dataBR = s => s ? String(s).slice(0, 10).split("-").reverse().join("/") : "—";
  K.dataBR = K.dataBR || dataBR;

  /* ---------- anexos do chamado ---------- */
  function AnexosChamado({ chamadoId, sessao, somenteLeitura }) {
    const [lista, setLista] = useState(null);
    const [enviando, setEnviando] = useState(0);
    const [erro, setErro] = useState("");
    useEffect(() => { if (chamadoId) api("chamados.anexo.listar", { chamadoId }).then(setLista, e => setErro(e.message)); }, [chamadoId]);
    if (!chamadoId) return h("p", { className: "cel-sub" }, "Salve o chamado para anexar fotos e arquivos.");
    async function enviar(e, categoria) {
      const arqs = Array.from(e.target.files || []); e.target.value = "";
      if (!arqs.length) return;
      setEnviando(arqs.length); setErro("");
      for (const a of arqs) {
        try {
          const arq = categoria === "foto" && K.OS && K.OS.comprimir && /^image\//.test(a.type) ? await K.OS.comprimir(a) : a;
          setLista(await K.enviarArquivo("chamados.anexo.enviar", arq, { chamadoId, categoria }));
        } catch (x) { setErro(x.message); }
        setEnviando(n => n - 1);
      }
    }
    async function excluir(a) {
      if (!(await K.confirmar({ titulo: "Tirar este arquivo do chamado?", texto: a.nome || "", botao: "Tirar", perigo: true }))) return;
      try { setLista(await api("chamados.anexo.excluir", { id: a.id })); } catch (x) { K.avisar(x.message, true); }
    }
    const eu = sessao && sessao.usuario ? sessao.usuario.id : 0;
    const podeTirar = a => !somenteLeitura && (a.porId === eu || K.temPerfil(sessao, "admin", "coord"));
    const fotos = (lista || []).filter(a => a.categoria === "foto");
    const docs = (lista || []).filter(a => a.categoria !== "foto");
    const botao = (rot, cat, accept, extra) => h("label", { className: "bt bt-p" }, rot,
      h("input", Object.assign({ type: "file", accept, onChange: e => enviar(e, cat), style: { display: "none" } }, extra || {})));
    return h("div", { className: "ch-anexos" },
      h(Aviso, null, erro),
      h("div", { className: "secao-titulo os-secao" }, h("span", null, "Fotos do problema (" + fotos.length + ")"),
        somenteLeitura ? null : h("span", { className: "os-foto-bts" },
          enviando ? h("span", { className: "bt bt-p disabled" }, "Enviando " + enviando + "…") : null,
          botao("📷 Câmera", "foto", "image/*", { capture: "environment" }), botao("🖼 Galeria", "foto", "image/*", { multiple: true }))),
      lista === null ? h("p", { className: "cel-sub" }, "Carregando…")
        : fotos.length ? h("div", { className: "os-fotos" }, fotos.map(f => h("span", { key: f.id, className: "ch-anexo-foto" },
            h("a", { className: "os-foto", href: K.urlAnexo(f.id), target: "_blank", rel: "noopener", title: (f.por || "") + " · " + K.dataHora(f.em) },
              h("img", { src: K.urlAnexo(f.id), alt: "Foto do chamado", loading: "lazy" })),
            podeTirar(f) ? h("button", { type: "button", className: "bt bt-leve bt-p bt-perigo", onClick: () => excluir(f), "aria-label": "Tirar foto" }, "×") : null)))
        : h("p", { className: "cel-sub" }, "Nenhuma foto ainda."),
      h("div", { className: "secao-titulo os-secao" }, h("span", null, "Orçamentos e documentos (" + docs.length + ")"),
        somenteLeitura ? null : botao("📎 Anexar arquivo", "orcamento", ".pdf,.doc,.docx,.xls,.xlsx,.odt,image/*", { multiple: true })),
      docs.length ? h("div", { className: "casa-lista" }, docs.map(a => h("div", { key: a.id, className: "casa-item" },
          h("div", null, h("a", { href: K.urlAnexo(a.id), target: "_blank", rel: "noopener" }, h("b", null, a.nome || "Arquivo")),
            h("div", { className: "cel-sub" }, (a.por || "—") + " · " + K.dataHora(a.em))),
          podeTirar(a) ? h("button", { type: "button", className: "bt bt-leve bt-p bt-perigo", onClick: () => excluir(a) }, "Tirar") : null)))
        : h("p", { className: "cel-sub" }, "Nenhum arquivo ainda. Use para orçamentos de fornecedores (PDF, Word, Excel ou foto)."));
  }

  K.AnexosChamado = AnexosChamado;

  /* CCB v2.1.1: fotos e arquivos escolhidos ANTES de o chamado existir — sobem logo depois de criado */
  function AnexosPendentes({ lista, setLista }) {
    async function escolher(e, categoria) {
      const arqs = Array.from(e.target.files || []); e.target.value = "";
      const novos = [];
      for (const a of arqs) {
        let arq = a;
        try { if (categoria === "foto" && K.OS && K.OS.comprimir && /^image\//.test(a.type)) arq = await K.OS.comprimir(a); } catch (x) { /* manda o original */ }
        novos.push({ arquivo: arq, nome: a.name, categoria, url: /^image\//.test(arq.type) ? URL.createObjectURL(arq) : null });
      }
      setLista(l => l.concat(novos));
    }
    const tirar = i => setLista(l => l.filter((_, j) => j !== i));
    const botao = (rot, cat, accept, extra) => h("label", { className: "bt bt-p" }, rot,
      h("input", Object.assign({ type: "file", accept, onChange: e => escolher(e, cat), style: { display: "none" } }, extra || {})));
    return h("div", { className: "ch-anexos" },
      h("div", { className: "secao-titulo os-secao" }, h("span", null, "Fotos e arquivos (" + lista.length + ")"),
        h("span", { className: "os-foto-bts" }, botao("📷 Câmera", "foto", "image/*", { capture: "environment" }), botao("🖼 Fotos", "foto", "image/*", { multiple: true }),
          botao("📎 Orçamento / arquivo", "orcamento", ".pdf,.doc,.docx,.xls,.xlsx,.odt,image/*", { multiple: true }))),
      lista.length ? h("div", { className: "casa-lista" }, lista.map((x, i) => h("div", { key: i, className: "casa-item" },
          h("div", { style: { display: "flex", gap: 8, alignItems: "center" } }, x.url ? h("img", { src: x.url, alt: "", style: { width: 44, height: 44, objectFit: "cover", borderRadius: 6 } }) : null,
            h("div", null, h("b", null, x.nome), h("div", { className: "cel-sub" }, x.categoria === "foto" ? "Foto do problema" : "Orçamento / documento"))),
          h("button", { type: "button", className: "bt bt-leve bt-p bt-perigo", onClick: () => tirar(i) }, "Tirar"))))
        : h("p", { className: "cel-sub" }, "Opcional: fotos do problema e orçamentos. Sobem junto quando o chamado for criado."));
  }
  async function enviarPendentes(chamadoId, lista) {
    let falhas = 0;
    for (const x of lista) { try { await K.enviarArquivo("chamados.anexo.enviar", x.arquivo, { chamadoId, categoria: x.categoria }); } catch (e) { falhas++; } }
    if (falhas) K.avisar(falhas + " arquivo(s) não subiram. Abra o chamado e anexe de novo.", true);
    return falhas;
  }
  K.AnexosPendentes = AnexosPendentes;
  K.enviarPendentes = enviarPendentes;
})();
