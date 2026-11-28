/* Sistema CCB v2 — app/limpeza.js: GERADO de fontes/cns (telas do CNS Limpeza da v1). Não editar à mão: rode fontes/cns/montar.sh */
(() => {
  var __defProp = Object.defineProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

  // react-shim.js
  var R = window.React;
  var { useState, useEffect, useRef, useMemo, useCallback, Fragment, createElement } = R;

  // react-dom-shim.js
  var createRoot = window.ReactDOM && window.ReactDOM.createRoot;
  var react_dom_shim_default = window.ReactDOM;

  // api.ts
  var ErroApi = class extends Error {
    constructor(status, mensagem, campos = {}) {
      super(mensagem);
      __publicField(this, "status");
      __publicField(this, "campos");
      this.status = status;
      this.campos = campos;
    }
  };
  async function api(metodo, caminho, corpo) {
    var _a, _b;
    try {
      return await K.api("cns.rest", { metodo, caminho, corpo: corpo != null ? corpo : null });
    } catch (e) {
      const x = e;
      throw new ErroApi((_a = x.http) != null ? _a : 0, x.message || "Algo deu errado. Tente novamente.", (_b = x.campos) != null ? _b : {});
    }
  }

  // ui.tsx
  function useRota() {
    const [rota, setRota] = useState(() => location.hash.slice(1) || "/");
    useEffect(() => {
      const f = () => {
        setRota(location.hash.slice(1) || "/");
        window.scrollTo(0, 0);
      };
      addEventListener("hashchange", f);
      return () => removeEventListener("hashchange", f);
    }, []);
    return rota;
  }
  function ir(rota) {
    location.hash = rota;
  }
  var caminhos = {
    inicio: "M3 11 12 4l9 7v9h-6v-6H9v6H3z",
    casas: "M4 21V10l8-6 8 6v11M9 21v-5h6v5M2 12l10-8 10 8",
    admin: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
    conta: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
    voltar: "M15 18l-6-6 6-6",
    seta: "M9 18l6-6-6-6",
    mais: "M12 5v14M5 12h14",
    busca: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3",
    usuarios: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
    grupos: "M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z",
    ajustes: "M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6",
    historico: "M12 8v4l3 3M3.05 11a9 9 0 1 1 .5 4M3 4v5h5",
    // v1.1.0
    camera: "M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
    telefone: "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z",
    mapa: "M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
    editar: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z",
    lixo: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6",
    cima: "M18 15l-6-6-6 6",
    baixo: "M6 9l6 6 6-6",
    fechar: "M18 6 6 18M6 6l12 12",
    estrela: "M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z",
    imagem: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM21 15l-5-5L5 21",
    pessoas: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
    // Fase 3 — chamados
    chamados: "M9 3h6v3H9zM16 4.5h2a2 2 0 0 1 2 2V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2h2M8.5 12.5l2 2 4.5-4.5M9 18h6",
    alerta: "M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01",
    documento: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5",
    certo: "M20 6 9 17l-5-5",
    enviar: "M22 2 11 13M22 2l-7 20-4-9-9-4z",
    relogio: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2",
    conversa: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
    raio: "M13 2 4 14h7l-1 8 9-12h-7z",
    gota: "M12 2.7c-3.6 4.5-6 7.9-6 11.1a6 6 0 0 0 12 0c0-3.2-2.4-6.6-6-11.1z",
    telhado: "M2 12 12 4l10 8M5 10v10h14V10M10 20v-5h4v5",
    vento: "M3 8h10a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h6",
    chave: "M21 2l-2 2M11.4 11.6a5.5 5.5 0 1 1-7.8 7.8 5.5 5.5 0 0 1 7.8-7.8zM11.4 11.6 15.5 7.5M15.5 7.5l3 3L22 7l-3-3",
    pincel: "M18.4 2.6a2 2 0 0 1 3 3L12 15l-4 1 1-4zM7 17c-2 0-3.5 1.3-3.5 3.5 2 0 3.5-.6 4.3-1.6",
    piso: "M3 3h18v18H3zM3 12h18M12 3v9M8 12v9M16 12v9",
    som: "M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14",
    escudo: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4",
    banco: "M4 10h16M4 14h16M6 14v6M18 14v6M6 10V6h12v4",
    folha: "M11 20a7 7 0 0 1-7-7c0-6 5-10 16-10 0 11-4 16-9 17zM4 21c4-5 7-8 12-11",
    balde: "M4 8h16l-1.6 12.2A2 2 0 0 1 16.4 22H7.6a2 2 0 0 1-2-1.8zM8 8a4 4 0 0 1 8 0M9 13h6",
    carrinho: "M3 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.5L21 8H6M10 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM18 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2z",
    menos: "M5 12h14",
    imprimir: "M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z",
    baixar: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3",
    obra: "M2 18h20M4 18v-3a8 8 0 0 1 16 0v3M10 7.3V4h4v3.3M8 18v-4M16 18v-4",
    moeda: "M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6",
    pausa: "M10 4H6v16h4zM18 4h-4v16h4z",
    play: "M6 4l14 8-14 8z",
    lista: "M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01",
    menu: "M3 6h18M3 12h18M3 18h18",
    sair: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
    outros: "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"
  };
  function Icone({ nome, tamanho = 22 }) {
    return /* @__PURE__ */ React.createElement(
      "svg",
      {
        width: tamanho,
        height: tamanho,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": "true"
      },
      /* @__PURE__ */ React.createElement("path", { d: caminhos[nome] })
    );
  }
  function Topo({ titulo, voltar, acao }) {
    return /* @__PURE__ */ React.createElement("header", { className: "topo" }, voltar && /* @__PURE__ */ React.createElement("a", { className: "topo-voltar", href: "#" + voltar, "aria-label": "Voltar" }, /* @__PURE__ */ React.createElement(Icone, { nome: "voltar" })), /* @__PURE__ */ React.createElement("h1", null, titulo), acao);
  }
  function Carregando() {
    return /* @__PURE__ */ React.createElement("div", { className: "carregando", role: "status" }, /* @__PURE__ */ React.createElement("span", { className: "girador" }), "Carregando\u2026");
  }
  function Aviso({ tipo = "erro", children }) {
    return /* @__PURE__ */ React.createElement("div", { className: "aviso aviso-" + tipo, role: tipo === "erro" ? "alert" : "status" }, children);
  }
  function Vazio({ children }) {
    return /* @__PURE__ */ React.createElement("p", { className: "vazio" }, children);
  }
  function Campo({ rotulo, nome, valor, aoMudar, erro, tipo = "text", dica, obrigatorio, autoComplete, inputMode }) {
    const id = "c-" + nome;
    return /* @__PURE__ */ React.createElement("div", { className: "campo" + (erro ? " campo-erro" : "") }, /* @__PURE__ */ React.createElement("label", { htmlFor: id }, rotulo, obrigatorio && /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, " *")), /* @__PURE__ */ React.createElement(
      "input",
      {
        id,
        name: nome,
        type: tipo,
        value: valor,
        onChange: (e) => aoMudar(e.target.value),
        required: obrigatorio,
        autoComplete,
        inputMode,
        "aria-invalid": !!erro,
        "aria-describedby": erro ? id + "-e" : dica ? id + "-d" : void 0
      }
    ), dica && !erro && /* @__PURE__ */ React.createElement("small", { id: id + "-d" }, dica), erro && /* @__PURE__ */ React.createElement("small", { id: id + "-e", className: "msg-erro" }, erro));
  }
  function Selecao({ rotulo, nome, valor, aoMudar, opcoes, erro, obrigatorio }) {
    const id = "c-" + nome;
    return /* @__PURE__ */ React.createElement("div", { className: "campo" + (erro ? " campo-erro" : "") }, /* @__PURE__ */ React.createElement("label", { htmlFor: id }, rotulo, obrigatorio && /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, " *")), /* @__PURE__ */ React.createElement("select", { id, value: valor, onChange: (e) => aoMudar(e.target.value), "aria-invalid": !!erro }, /* @__PURE__ */ React.createElement("option", { value: "" }, "Escolha\u2026"), opcoes.map((o) => /* @__PURE__ */ React.createElement("option", { key: o.valor, value: o.valor }, o.texto))), erro && /* @__PURE__ */ React.createElement("small", { className: "msg-erro" }, erro));
  }
  function AreaTexto({ rotulo, nome, valor, aoMudar, erro, dica, linhas = 3, obrigatorio, placeholder }) {
    const id = "c-" + nome;
    return /* @__PURE__ */ React.createElement("div", { className: "campo" + (erro ? " campo-erro" : "") }, /* @__PURE__ */ React.createElement("label", { htmlFor: id }, rotulo, obrigatorio && /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, " *")), /* @__PURE__ */ React.createElement("textarea", { id, rows: linhas, value: valor, onChange: (e) => aoMudar(e.target.value), "aria-invalid": !!erro, placeholder }), dica && !erro && /* @__PURE__ */ React.createElement("small", null, dica), erro && /* @__PURE__ */ React.createElement("small", { className: "msg-erro" }, erro));
  }
  async function reduzirImagem(arquivo) {
    const url = URL.createObjectURL(arquivo);
    try {
      const img = await new Promise((ok, falha) => {
        const i = new Image();
        i.onload = () => ok(i);
        i.onerror = () => falha(new Error("N\xE3o foi poss\xEDvel abrir esta imagem."));
        i.src = url;
      });
      const f = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement("canvas");
      c.width = Math.round(img.naturalWidth * f);
      c.height = Math.round(img.naturalHeight * f);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL("image/jpeg", 0.82);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  function reais(v) {
    if (v === null || v === void 0) return "\u2014";
    return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }
  function dataDia(s) {
    if (!s) return "\u2014";
    const [a, m, d] = s.slice(0, 10).split("-");
    return `${d}/${m}/${a}`;
  }
  function dataCurta(s) {
    if (!s) return "\u2014";
    const d = new Date(s.replace(" ", "T"));
    const hoje = /* @__PURE__ */ new Date();
    const ontem = /* @__PURE__ */ new Date();
    ontem.setDate(hoje.getDate() - 1);
    const hora = d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    if (d.toDateString() === hoje.toDateString()) return "hoje, " + hora;
    if (d.toDateString() === ontem.toDateString()) return "ontem, " + hora;
    return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: d.getFullYear() === hoje.getFullYear() ? void 0 : "2-digit" });
  }
  function mensagemDe(e) {
    if (e instanceof ErroApi) return e.message;
    if (e instanceof Error && e.message) return e.message;
    return "Algo deu errado. Tente novamente.";
  }
  function camposDe(e) {
    return e instanceof ErroApi ? e.campos : {};
  }
  function dataHora(s) {
    if (!s) return "\u2014";
    const d = new Date(s.replace(" ", "T"));
    return d.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  // telas/Limpeza.tsx
  var TOM_PEDIDO = {
    rascunho: "aguarda",
    enviado: "andamento",
    conferido: "andamento",
    devolvido: "aguarda",
    aprovado: "feito",
    entregue: "feito",
    cancelado: "parado"
  };
  var ICONE_CATEGORIA = {
    limpeza: "balde",
    banheiro: "gota",
    cozinha: "balde",
    descartaveis: "lixo",
    utensilios: "outros",
    epi: "escudo",
    equipamentos: "ajustes",
    outros: "outros"
  };
  var EVENTOS = {
    criado: "Come\xE7ou o pedido",
    enviado: "Enviou o pedido",
    envio_desfeito: "Desfez o envio para corrigir",
    conferido: "Fez a 1\xAA an\xE1lise e passou para a coordena\xE7\xE3o",
    aprovado: "Aprovou o pedido (an\xE1lise final)",
    devolvido: "Devolveu para ajuste",
    recebido: "Confirmou o recebimento",
    fora_do_ciclo: "Ficou fora do ciclo",
    faltou_na_entrega: "Registrou o que faltou na entrega"
  };
  function diasAte(data) {
    const [a, m, d] = data.split("-").map(Number);
    const alvo = new Date(a, m - 1, d);
    const hoje = /* @__PURE__ */ new Date();
    hoje.setHours(0, 0, 0, 0);
    return Math.round((alvo.getTime() - hoje.getTime()) / 864e5);
  }
  function textoPrazo(c) {
    if (c.status !== "aberto") return c.status_nome;
    const n = diasAte(c.prazo);
    if (n < 0) return `Prazo encerrado em ${dataDia(c.prazo)}`;
    if (n === 0) return "\xDAltimo dia para pedir: hoje";
    if (n === 1) return "\xDAltimo dia para pedir: amanh\xE3";
    return `Pedidos at\xE9 ${dataDia(c.prazo)} (faltam ${n} dias)`;
  }
  var semAcento = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  var precoTexto = (p, unidade) => p === null ? "Sem pre\xE7o" : reais(p) + (unidade ? ` / ${unidade}` : "");
  function SeloPedido({ status, nome }) {
    var _a;
    return /* @__PURE__ */ React.createElement("span", { className: "selo-status tom-" + (status ? (_a = TOM_PEDIDO[status]) != null ? _a : "parado" : "aguarda") }, nome);
  }
  function FotoProduto({ url, categoria, grande }) {
    var _a;
    return /* @__PURE__ */ React.createElement("span", { className: "foto-produto" + (grande ? " grande" : "") }, url ? /* @__PURE__ */ React.createElement("img", { src: url, alt: "", loading: "lazy" }) : /* @__PURE__ */ React.createElement(Icone, { nome: (_a = ICONE_CATEGORIA[categoria]) != null ? _a : "balde", tamanho: grande ? 44 : 24 }));
  }
  function PainelLimpeza({ usuario }) {
    var _a;
    const [r, setR] = useState(null);
    const [erro, setErro] = useState("");
    const carregar = useCallback(() => api("GET", "/cns/resumo").then(setR).catch((e) => setErro(mensagemDe(e))), []);
    useEffect(() => {
      carregar();
    }, [carregar]);
    const pode = (p) => usuario.permissoes.includes(p);
    if (erro) return /* @__PURE__ */ React.createElement("main", { className: "pagina" }, /* @__PURE__ */ React.createElement(Topo, { titulo: "Limpeza" }), /* @__PURE__ */ React.createElement(Aviso, null, erro));
    if (!r) return /* @__PURE__ */ React.createElement("main", { className: "pagina" }, /* @__PURE__ */ React.createElement(Carregando, null));
    const c = r.ciclo;
    const final = pode("cns.gerir");
    return /* @__PURE__ */ React.createElement("main", { className: "pagina" }, /* @__PURE__ */ React.createElement(Topo, { titulo: "Material de limpeza" }), c ? /* @__PURE__ */ React.createElement("section", { className: "cartao cartao-ciclo tom-ciclo-" + c.status }, /* @__PURE__ */ React.createElement("span", { className: "rotulo-pequeno" }, "Pedido do m\xEAs", c.automatico ? " \xB7 aberto pela agenda" : ""), /* @__PURE__ */ React.createElement("h2", null, c.nome), /* @__PURE__ */ React.createElement("p", { className: "prazo-ciclo" }, /* @__PURE__ */ React.createElement(Icone, { nome: "relogio", tamanho: 18 }), textoPrazo(c)), c.observacao && /* @__PURE__ */ React.createElement("p", { className: "pre fraco" }, c.observacao)) : /* @__PURE__ */ React.createElement(Aviso, { tipo: "info" }, "Nenhum pedido aberto no momento.", ((_a = r.agenda) == null ? void 0 : _a.proxima) ? ` O pr\xF3ximo (${r.agenda.proxima.nome}) abre em ${dataDia(r.agenda.proxima.abre)}.` : " A Coordena\xE7\xE3o CNS avisa quando abrir o pr\xF3ximo."), r.casas.length > 0 && c && /* @__PURE__ */ React.createElement("section", { className: "bloco" }, /* @__PURE__ */ React.createElement("h2", null, r.casas.length === 1 ? "Pedido da sua casa" : "Pedidos das casas do grupo"), /* @__PURE__ */ React.createElement("ul", { className: "lista" }, r.casas.map((x) => /* @__PURE__ */ React.createElement("li", { key: x.casa_id }, /* @__PURE__ */ React.createElement("a", { className: "item item-chamado" + (x.para_mim ? " para-mim" : ""), href: `#/limpeza/loja/${x.casa_id}` }, /* @__PURE__ */ React.createElement("span", { className: "chamado-simbolo" }, /* @__PURE__ */ React.createElement(Icone, { nome: "carrinho" })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, x.casa_nome), /* @__PURE__ */ React.createElement("span", { className: "linha-selos" }, /* @__PURE__ */ React.createElement(SeloPedido, { status: x.status, nome: x.status_nome }), x.para_mim && /* @__PURE__ */ React.createElement("span", { className: "selo-vez" }, "Sua vez"))), /* @__PURE__ */ React.createElement("span", { className: "botao botao-pequeno botao-cheio" }, x.status === null ? "Fazer pedido" : ["rascunho", "devolvido"].includes(x.status) && c.status === "aberto" && !c.prazo_passou ? "Continuar" : "Ver")))))), pode("cns.conferir") && c && /* @__PURE__ */ React.createElement("section", { className: "bloco" }, /* @__PURE__ */ React.createElement("div", { className: "bloco-cabeca" }, /* @__PURE__ */ React.createElement("h2", null, final ? "An\xE1lise final" : "An\xE1lise dos pedidos"), /* @__PURE__ */ React.createElement("a", { href: "#/limpeza/pedidos" }, "Ver todos os pedidos")), /* @__PURE__ */ React.createElement("a", { className: "contador-bloco" + (r.conferir ? " destaque" : ""), href: "#/limpeza/pedidos" }, /* @__PURE__ */ React.createElement("strong", null, r.conferir), /* @__PURE__ */ React.createElement("span", null, r.conferir === 1 ? "pedido esperando sua an\xE1lise" : "pedidos esperando sua an\xE1lise")), /* @__PURE__ */ React.createElement("p", { className: "fraco margem-cima" }, final ? "Chegam aqui os pedidos j\xE1 analisados pelas orientadoras (e os das casas sem orientadora)." : "Depois da sua an\xE1lise, o pedido vai para a an\xE1lise final da Coordena\xE7\xE3o CNS.")), !pode("cns.gerir") && (r.casas.length > 0 || pode("cns.conferir") || pode("cns.compras")) && /* @__PURE__ */ React.createElement("a", { className: "cartao cartao-link margem-cima", href: "#/limpeza/estoque" }, /* @__PURE__ */ React.createElement(Icone, { nome: "grupos" }), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, r.casas.length === 1 && !pode("cns.conferir") ? "Estoque da casa" : "Estoque de limpeza"), /* @__PURE__ */ React.createElement("small", null, pode("cns.conferir") ? "O que tem em cada casa e a contagem do DML" : "O que a casa tem no DML")), /* @__PURE__ */ React.createElement(Icone, { nome: "seta" })), pode("cns.visitas") && /* @__PURE__ */ React.createElement("a", { className: "cartao cartao-link margem-cima", href: "#/limpeza/visitas" }, /* @__PURE__ */ React.createElement(Icone, { nome: "lista" }), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, "Visitas \xE0s casas"), /* @__PURE__ */ React.createElement("small", null, "Relat\xF3rio de visita: checklist e fotos, para imprimir ou gerar PDF")), /* @__PURE__ */ React.createElement(Icone, { nome: "seta" })), usuario.perfis.includes("administrador") && !pode("cns.gerir") && !pode("cns.pedir") && /* @__PURE__ */ React.createElement(Aviso, { tipo: "info" }, "Como administrador voc\xEA s\xF3 acompanha a limpeza. Para abrir ciclos e cuidar do cat\xE1logo, d\xEA a voc\xEA mesmo o perfil Coordena\xE7\xE3o CNS em ", /* @__PURE__ */ React.createElement("a", { href: `#/admin/usuarios/${usuario.id}` }, "Admin \u203A Usu\xE1rios"), "."), (pode("cns.gerir") || pode("cns.compras")) && /* @__PURE__ */ React.createElement(GestaoCiclo, { resumo: r, usuario, aoMudar: carregar }), pode("cns.gerir") && r.agenda && /* @__PURE__ */ React.createElement(AgendaCiclos, { agenda: r.agenda, aoMudar: carregar }));
  }
  function AgendaCiclos({ agenda, aoMudar }) {
    const [editando, setEditando] = useState(false);
    const [d, setD] = useState({ ativa: agenda.ativa, dia_abertura: String(agenda.dia_abertura), dia_prazo: String(agenda.dia_prazo) });
    const [erros, setErros] = useState({});
    const [erro, setErro] = useState("");
    const [enviando, setEnviando] = useState(false);
    const dias = Array.from({ length: 28 }, (_, i) => String(i + 1));
    const prazoNoMesSeguinte = Number(d.dia_prazo) < Number(d.dia_abertura);
    async function salvar(e) {
      e.preventDefault();
      setErro("");
      setErros({});
      setEnviando(true);
      try {
        await api("PUT", "/cns/agenda", { ativa: d.ativa, dia_abertura: Number(d.dia_abertura), dia_prazo: Number(d.dia_prazo) });
        setEditando(false);
        aoMudar();
      } catch (err) {
        setErro(mensagemDe(err));
        setErros(camposDe(err));
      } finally {
        setEnviando(false);
      }
    }
    return /* @__PURE__ */ React.createElement("section", { className: "bloco" }, /* @__PURE__ */ React.createElement("h2", null, "Abertura autom\xE1tica"), !editando ? /* @__PURE__ */ React.createElement("div", { className: "cartao" }, agenda.ativa ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", null, /* @__PURE__ */ React.createElement("strong", null, "Ligada."), " Todo m\xEAs o pedido abre sozinho no dia ", agenda.dia_abertura, ", com prazo at\xE9 o dia ", agenda.dia_prazo, agenda.dia_prazo < agenda.dia_abertura ? " do m\xEAs seguinte" : "", "."), agenda.proxima && /* @__PURE__ */ React.createElement("p", { className: "fraco" }, "Pr\xF3ximo: ", agenda.proxima.nome, ", abre em ", dataDia(agenda.proxima.abre), " e vai at\xE9 ", dataDia(agenda.proxima.prazo), ".")) : /* @__PURE__ */ React.createElement("p", null, "Desligada. Os ciclos s\xE3o abertos \xE0 m\xE3o, pelo bot\xE3o acima."), /* @__PURE__ */ React.createElement("button", { className: "botao margem-cima", onClick: () => {
      setD({ ativa: agenda.ativa, dia_abertura: String(agenda.dia_abertura), dia_prazo: String(agenda.dia_prazo) });
      setEditando(true);
    } }, /* @__PURE__ */ React.createElement(Icone, { nome: "relogio" }), agenda.ativa ? "Mudar os dias" : "Ligar a abertura autom\xE1tica")) : /* @__PURE__ */ React.createElement("form", { className: "cartao painel-form", onSubmit: salvar, noValidate: true }, erro && /* @__PURE__ */ React.createElement(Aviso, null, erro), /* @__PURE__ */ React.createElement("label", { className: "caixa" }, /* @__PURE__ */ React.createElement("input", { type: "checkbox", checked: d.ativa, onChange: (e) => setD({ ...d, ativa: e.target.checked }) }), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, "Abrir o pedido do m\xEAs sozinho"), /* @__PURE__ */ React.createElement("small", null, "O ciclo abre no primeiro acesso a partir do dia marcado. Fechar continua com a Coordena\xE7\xE3o, depois da an\xE1lise final."))), /* @__PURE__ */ React.createElement("div", { className: "duas-colunas" }, /* @__PURE__ */ React.createElement("div", { className: "campo" + (erros.dia_abertura ? " campo-erro" : "") }, /* @__PURE__ */ React.createElement("label", { htmlFor: "ag-abre" }, "Abre no dia"), /* @__PURE__ */ React.createElement("select", { id: "ag-abre", value: d.dia_abertura, onChange: (e) => setD({ ...d, dia_abertura: e.target.value }) }, dias.map((x) => /* @__PURE__ */ React.createElement("option", { key: x }, x))), erros.dia_abertura && /* @__PURE__ */ React.createElement("small", { className: "msg-erro" }, erros.dia_abertura)), /* @__PURE__ */ React.createElement("div", { className: "campo" + (erros.dia_prazo ? " campo-erro" : "") }, /* @__PURE__ */ React.createElement("label", { htmlFor: "ag-prazo" }, "Prazo at\xE9 o dia"), /* @__PURE__ */ React.createElement("select", { id: "ag-prazo", value: d.dia_prazo, onChange: (e) => setD({ ...d, dia_prazo: e.target.value }) }, dias.map((x) => /* @__PURE__ */ React.createElement("option", { key: x }, x))), erros.dia_prazo ? /* @__PURE__ */ React.createElement("small", { className: "msg-erro" }, erros.dia_prazo) : /* @__PURE__ */ React.createElement("small", null, prazoNoMesSeguinte ? "do m\xEAs seguinte" : "do mesmo m\xEAs"))), /* @__PURE__ */ React.createElement("p", { className: "fraco" }, "Vai at\xE9 o dia 28 para funcionar em todos os meses."), /* @__PURE__ */ React.createElement("div", { className: "acoes-form" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "botao", onClick: () => setEditando(false) }, "Cancelar"), /* @__PURE__ */ React.createElement("button", { className: "botao botao-cheio", disabled: enviando }, "Salvar"))));
  }
  function GestaoCiclo({ resumo, usuario, aoMudar }) {
    var _a, _b, _c, _d;
    const c = resumo.ciclo;
    const gerir = usuario.permissoes.includes("cns.gerir");
    const compras = usuario.permissoes.includes("cns.compras");
    const [aberto, setAberto] = useState(null);
    const [d, setD] = useState({ nome: "", prazo: "", observacao: "", valor: "", texto: "" });
    const [aprovarPendentes, setAprovarPendentes] = useState(true);
    const [erros, setErros] = useState({});
    const [erro, setErro] = useState("");
    const [enviando, setEnviando] = useState(false);
    const mudar = (k) => (v) => setD((x) => ({ ...x, [k]: v }));
    const contagem = c == null ? void 0 : c.pedidos;
    const pendentes2 = ((_a = contagem == null ? void 0 : contagem.enviado) != null ? _a : 0) + ((_b = contagem == null ? void 0 : contagem.conferido) != null ? _b : 0);
    async function fazer(f) {
      setErro("");
      setErros({});
      setEnviando(true);
      try {
        await f();
        setAberto(null);
        aoMudar();
      } catch (e) {
        setErro(mensagemDe(e));
        setErros(camposDe(e));
      } finally {
        setEnviando(false);
      }
    }
    const [faltas, setFaltas] = useState(null);
    async function entregar(forcar) {
      if (!c) return;
      setErro("");
      setEnviando(true);
      try {
        await api("POST", `/cns/ciclos/${c.id}/acoes`, { acao: "distribuido", forcar });
        setFaltas(null);
        aoMudar();
      } catch (e) {
        const f = camposDe(e).faltas;
        if (f) {
          try {
            setFaltas(JSON.parse(f));
          } catch {
            setErro(mensagemDe(e));
          }
        } else setErro(mensagemDe(e));
      } finally {
        setEnviando(false);
      }
    }
    const sugestao = () => {
      const prox = /* @__PURE__ */ new Date();
      prox.setDate(prox.getDate() + 10);
      const mes = /* @__PURE__ */ new Date();
      mes.setMonth(mes.getMonth() + 1);
      const nome = mes.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
      setD((x) => ({ ...x, nome: nome.charAt(0).toUpperCase() + nome.slice(1).replace(" de ", "/"), prazo: prox.toLocaleDateString("sv-SE") }));
    };
    return /* @__PURE__ */ React.createElement("section", { className: "bloco" }, /* @__PURE__ */ React.createElement("h2", null, gerir ? "Coordena\xE7\xE3o" : "Compras"), erro && !aberto && /* @__PURE__ */ React.createElement(Aviso, null, erro), /* @__PURE__ */ React.createElement("div", { className: "atalhos atalhos-tres" }, c && /* @__PURE__ */ React.createElement("a", { href: `#/limpeza/consolidado/${c.id}`, className: "atalho" }, /* @__PURE__ */ React.createElement(Icone, { nome: "documento" }), gerir ? "Consolida\xE7\xE3o" : "Lista de compra"), gerir && /* @__PURE__ */ React.createElement("a", { href: "#/limpeza/catalogo", className: "atalho" }, /* @__PURE__ */ React.createElement(Icone, { nome: "balde" }), "Cat\xE1logo"), /* @__PURE__ */ React.createElement("a", { href: "#/limpeza/ciclos", className: "atalho" }, /* @__PURE__ */ React.createElement(Icone, { nome: "historico" }), "Ciclos"), gerir && /* @__PURE__ */ React.createElement("a", { href: "#/limpeza/estoque", className: "atalho" }, /* @__PURE__ */ React.createElement(Icone, { nome: "grupos" }), "Estoque")), gerir && (!c || c.status !== "aberto") && aberto !== "novo" && /* @__PURE__ */ React.createElement("button", { className: "botao botao-largo margem-cima", onClick: () => {
      sugestao();
      setAberto("novo");
    } }, /* @__PURE__ */ React.createElement(Icone, { nome: "mais" }), "Abrir um ciclo agora"), aberto === "novo" && /* @__PURE__ */ React.createElement("form", { className: "cartao painel-form", onSubmit: (e) => {
      e.preventDefault();
      fazer(() => api("POST", "/cns/ciclos", d));
    }, noValidate: true }, erro && /* @__PURE__ */ React.createElement(Aviso, null, erro), /* @__PURE__ */ React.createElement(Campo, { rotulo: "Nome do ciclo", nome: "ciclo-nome", valor: d.nome, aoMudar: mudar("nome"), erro: erros.nome, dica: "Ex.: Novembro/2026", obrigatorio: true }), /* @__PURE__ */ React.createElement(Campo, { rotulo: "Prazo para as casas pedirem", nome: "ciclo-prazo", tipo: "date", valor: d.prazo, aoMudar: mudar("prazo"), erro: erros.prazo, obrigatorio: true }), /* @__PURE__ */ React.createElement(AreaTexto, { rotulo: "Aviso para as casas (opcional)", nome: "ciclo-obs", valor: d.observacao, aoMudar: mudar("observacao"), erro: erros.observacao, linhas: 2 }), /* @__PURE__ */ React.createElement("div", { className: "acoes-form" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "botao", onClick: () => setAberto(null) }, "Cancelar"), /* @__PURE__ */ React.createElement("button", { className: "botao botao-cheio", disabled: enviando }, "Abrir ciclo"))), c && /* @__PURE__ */ React.createElement("div", { className: "cartao" + (resumo.tarefa_ciclo ? " cartao-acoes sua-vez" : "") }, /* @__PURE__ */ React.createElement("div", { className: "cartao-cabeca" }, /* @__PURE__ */ React.createElement("h2", null, c.nome), /* @__PURE__ */ React.createElement("span", { className: "selo-status tom-" + (c.status === "distribuido" ? "feito" : "andamento") }, c.status_nome)), contagem && /* @__PURE__ */ React.createElement("ul", { className: "por-categoria" }, [["enviado", "Com as orientadoras"], ["conferido", "Para an\xE1lise final"], ["aprovado", "Aprovados"], ["devolvido", "Devolvidos"], ["rascunho", "N\xE3o enviados"], ["entregue", "Recebidos"], ["cancelado", "Fora do ciclo"]].filter(([k]) => contagem[k]).map(([k, n]) => /* @__PURE__ */ React.createElement("li", { key: k }, /* @__PURE__ */ React.createElement("span", null, n), /* @__PURE__ */ React.createElement("strong", null, contagem[k])))), c.status === "aberto" && gerir && /* @__PURE__ */ React.createElement(React.Fragment, null, c.prazo_passou && /* @__PURE__ */ React.createElement("p", { className: "dica-passo" }, /* @__PURE__ */ React.createElement(Icone, { nome: "alerta", tamanho: 16 }), "O prazo terminou. Termine a an\xE1lise final e feche o ciclo para consolidar."), /* @__PURE__ */ React.createElement("div", { className: "botoes-acao" }, /* @__PURE__ */ React.createElement("button", { className: "botao" + (c.prazo_passou ? " botao-cheio" : ""), onClick: () => setAberto(aberto === "fechar" ? null : "fechar") }, "Fechar o ciclo"), /* @__PURE__ */ React.createElement("button", { className: "botao", onClick: () => {
      setD((x) => {
        var _a2;
        return { ...x, nome: c.nome, prazo: c.prazo, observacao: (_a2 = c.observacao) != null ? _a2 : "" };
      });
      setAberto(aberto === "editar" ? null : "editar");
    } }, "Mudar prazo"), /* @__PURE__ */ React.createElement("a", { className: "botao", href: "#/limpeza/pedidos" }, "Ver pedidos"))), aberto === "editar" && /* @__PURE__ */ React.createElement("form", { className: "painel-acao", onSubmit: (e) => {
      e.preventDefault();
      fazer(() => api("PUT", `/cns/ciclos/${c.id}`, { nome: d.nome, prazo: d.prazo, observacao: d.observacao }));
    }, noValidate: true }, erro && /* @__PURE__ */ React.createElement(Aviso, null, erro), /* @__PURE__ */ React.createElement(Campo, { rotulo: "Nome", nome: "e-ciclo-nome", valor: d.nome, aoMudar: mudar("nome"), erro: erros.nome }), /* @__PURE__ */ React.createElement(Campo, { rotulo: "Prazo", nome: "e-ciclo-prazo", tipo: "date", valor: d.prazo, aoMudar: mudar("prazo"), erro: erros.prazo }), /* @__PURE__ */ React.createElement(AreaTexto, { rotulo: "Aviso para as casas", nome: "e-ciclo-obs", valor: d.observacao, aoMudar: mudar("observacao"), linhas: 2 }), /* @__PURE__ */ React.createElement("div", { className: "acoes-form" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "botao", onClick: () => setAberto(null) }, "Voltar"), /* @__PURE__ */ React.createElement("button", { className: "botao botao-cheio", disabled: enviando }, "Salvar"))), aberto === "fechar" && /* @__PURE__ */ React.createElement("form", { className: "painel-acao", onSubmit: (e) => {
      e.preventDefault();
      fazer(() => api("POST", `/cns/ciclos/${c.id}/acoes`, { acao: "fechar", aprovar_enviados: aprovarPendentes }));
    }, noValidate: true }, erro && /* @__PURE__ */ React.createElement(Aviso, null, erro), /* @__PURE__ */ React.createElement("p", null, "Depois de fechar, as casas n\xE3o pedem mais neste ciclo e voc\xEA consolida com o DML Central para liberar a compra."), pendentes2 > 0 && /* @__PURE__ */ React.createElement("label", { className: "caixa" }, /* @__PURE__ */ React.createElement("input", { type: "checkbox", checked: aprovarPendentes, onChange: (e) => setAprovarPendentes(e.target.checked) }), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, "Aprovar como est\xE3o os ", pendentes2, " pedido(s) ainda em an\xE1lise"), /* @__PURE__ */ React.createElement("small", null, "Mant\xE9m os ajustes j\xE1 feitos pelas orientadoras. Se desmarcar, eles ficam fora deste ciclo."))), !!((contagem == null ? void 0 : contagem.rascunho) || (contagem == null ? void 0 : contagem.devolvido)) && /* @__PURE__ */ React.createElement("p", { className: "fraco" }, ((_c = contagem.rascunho) != null ? _c : 0) + ((_d = contagem.devolvido) != null ? _d : 0), " pedido(s) n\xE3o enviado(s) ou devolvido(s) v\xE3o ficar fora deste ciclo."), /* @__PURE__ */ React.createElement("div", { className: "acoes-form" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "botao", onClick: () => setAberto(null) }, "Voltar"), /* @__PURE__ */ React.createElement("button", { className: "botao botao-cheio", disabled: enviando }, "Fechar ciclo"))), c.status === "fechado" && !c.liberado_compras_em && (gerir ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { className: "dica-passo" }, /* @__PURE__ */ React.createElement(Icone, { nome: "documento", tamanho: 16 }), "Confira quanto comprar de cada produto (j\xE1 desconta o que tem no DML Central) e libere a lista para Compras."), /* @__PURE__ */ React.createElement("div", { className: "botoes-acao" }, /* @__PURE__ */ React.createElement("a", { className: "botao botao-cheio", href: `#/limpeza/consolidado/${c.id}` }, /* @__PURE__ */ React.createElement(Icone, { nome: "documento" }), "Consolidar e liberar a compra"))) : /* @__PURE__ */ React.createElement("p", { className: "fraco" }, "Esperando a Coordena\xE7\xE3o CNS consolidar com o DML Central e liberar a lista de compra.")), c.status === "fechado" && c.liberado_compras_em && compras && aberto !== "comprado" && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { className: "fraco" }, "Lista liberada pela Coordena\xE7\xE3o em ", dataCurta(c.liberado_compras_em), "."), /* @__PURE__ */ React.createElement("div", { className: "botoes-acao" }, /* @__PURE__ */ React.createElement("a", { className: "botao", href: `#/limpeza/consolidado/${c.id}/compra` }, /* @__PURE__ */ React.createElement(Icone, { nome: "documento" }), "Ver lista por fornecedor"), /* @__PURE__ */ React.createElement("button", { className: "botao botao-cheio", onClick: () => setAberto("comprado") }, "Registrar compra"))), aberto === "comprado" && /* @__PURE__ */ React.createElement("form", { className: "painel-acao", onSubmit: (e) => {
      e.preventDefault();
      fazer(() => api("POST", `/cns/ciclos/${c.id}/acoes`, { acao: "comprado", valor: d.valor, texto: d.texto }));
    }, noValidate: true }, erro && /* @__PURE__ */ React.createElement(Aviso, null, erro), /* @__PURE__ */ React.createElement(Campo, { rotulo: "Valor total da compra (R$, opcional)", nome: "compra-valor", valor: d.valor, aoMudar: mudar("valor"), erro: erros.valor, inputMode: "decimal" }), /* @__PURE__ */ React.createElement(AreaTexto, { rotulo: "Observa\xE7\xE3o (opcional)", nome: "compra-texto", valor: d.texto, aoMudar: mudar("texto"), linhas: 2, dica: "Ex.: o que faltou em algum fornecedor." }), /* @__PURE__ */ React.createElement("div", { className: "acoes-form" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "botao", onClick: () => setAberto(null) }, "Voltar"), /* @__PURE__ */ React.createElement("button", { className: "botao botao-cheio", disabled: enviando }, "Confirmar compra"))), c.status === "comprado" && gerir && !c.estoque_recebido_em && (aberto === "receber" ? /* @__PURE__ */ React.createElement(ReceberCompra, { ciclo: c, aoVoltar: () => setAberto(null), aoSalvar: () => {
      setAberto(null);
      aoMudar();
    } }) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { className: "dica-passo" }, /* @__PURE__ */ React.createElement(Icone, { nome: "balde", tamanho: 16 }), "Quando o material chegar no DML Central, confira e registre a chegada. Depois \xE9 s\xF3 entregar \xE0s casas."), /* @__PURE__ */ React.createElement("div", { className: "botoes-acao" }, /* @__PURE__ */ React.createElement("button", { className: "botao botao-cheio", onClick: () => setAberto("receber") }, /* @__PURE__ */ React.createElement(Icone, { nome: "certo" }), "Registrar a chegada da compra")))), c.status === "comprado" && gerir && c.estoque_recebido_em && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { className: "fraco" }, "Chegou no DML Central em ", dataCurta(c.estoque_recebido_em), "."), faltas ? /* @__PURE__ */ React.createElement("div", { className: "painel-acao painel-faltas" }, /* @__PURE__ */ React.createElement("p", null, /* @__PURE__ */ React.createElement("strong", null, "N\xE3o tem no DML Central tudo o que foi aprovado:")), /* @__PURE__ */ React.createElement("ul", { className: "lista-faltas" }, faltas.map((f) => /* @__PURE__ */ React.createElement("li", { key: f.produto_id }, /* @__PURE__ */ React.createElement("span", null, f.nome), /* @__PURE__ */ React.createElement("span", null, "precisa ", f.precisa, ", tem ", f.tem)))), /* @__PURE__ */ React.createElement("p", { className: "fraco" }, "Voc\xEA pode lan\xE7ar uma entrada no Central (se o material chegou depois) ou entregar o que tem. O que faltar fica registrado no pedido de cada casa."), /* @__PURE__ */ React.createElement("div", { className: "acoes-form" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "botao", onClick: () => setFaltas(null) }, "Voltar"), /* @__PURE__ */ React.createElement("button", { className: "botao botao-cheio", disabled: enviando, onClick: () => entregar(true) }, "Entregar mesmo assim"))) : /* @__PURE__ */ React.createElement("div", { className: "botoes-acao" }, /* @__PURE__ */ React.createElement("a", { className: "botao", href: `#/limpeza/consolidado/${c.id}/separacao` }, /* @__PURE__ */ React.createElement(Icone, { nome: "imprimir" }), "Separa\xE7\xE3o por casa"), /* @__PURE__ */ React.createElement("button", { className: "botao botao-cheio", disabled: enviando, onClick: () => entregar(false) }, "Marcar como entregue \xE0s casas"))), c.valor_compra !== null && /* @__PURE__ */ React.createElement("p", { className: "fraco" }, "Compra registrada: ", reais(c.valor_compra))));
  }
  function ReceberCompra({ ciclo, aoVoltar, aoSalvar }) {
    const [d, setD] = useState(null);
    const [qtd, setQtd] = useState({});
    const [texto, setTexto] = useState("");
    const [erro, setErro] = useState("");
    const [enviando, setEnviando] = useState(false);
    useEffect(() => {
      api("GET", `/cns/ciclos/${ciclo.id}/consolidado`).then((r) => {
        setD(r);
        setQtd(Object.fromEntries(r.produtos.filter((p) => p.comprar > 0).map((p) => [p.produto_id, p.comprar])));
      }).catch((e) => setErro(mensagemDe(e)));
    }, [ciclo.id]);
    async function salvar(e) {
      e.preventDefault();
      setErro("");
      setEnviando(true);
      try {
        await api("POST", `/cns/ciclos/${ciclo.id}/receber`, { texto, itens: Object.entries(qtd).map(([produto_id, quantidade]) => ({ produto_id: Number(produto_id), quantidade })) });
        aoSalvar();
      } catch (err) {
        setErro(mensagemDe(err));
      } finally {
        setEnviando(false);
      }
    }
    if (!d) return erro ? /* @__PURE__ */ React.createElement(Aviso, null, erro) : /* @__PURE__ */ React.createElement(Carregando, null);
    const lista = d.produtos.filter((p) => p.comprar > 0);
    const diferente = lista.filter((p) => qtd[p.produto_id] !== p.comprar).length;
    return /* @__PURE__ */ React.createElement("form", { className: "painel-acao", onSubmit: salvar, noValidate: true }, /* @__PURE__ */ React.createElement("p", null, "Confira o que chegou no DML Central. J\xE1 vem preenchido com a lista de compra; acerte o que veio diferente."), erro && /* @__PURE__ */ React.createElement(Aviso, null, erro), /* @__PURE__ */ React.createElement("ul", { className: "revisao" }, lista.map((p) => {
      var _a;
      return /* @__PURE__ */ React.createElement("li", { key: p.produto_id, className: qtd[p.produto_id] !== p.comprar ? "alterado" : "" }, /* @__PURE__ */ React.createElement(FotoProduto, { url: null, categoria: p.categoria }), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, p.nome), /* @__PURE__ */ React.createElement("small", null, p.fornecedor ? p.fornecedor + " \xB7 " : "", "comprado: ", p.comprar)), /* @__PURE__ */ React.createElement(
        Contador,
        {
          valor: (_a = qtd[p.produto_id]) != null ? _a : 0,
          nome: p.nome,
          max: null,
          semLixo: true,
          aoMenos: () => {
            var _a2;
            return setQtd({ ...qtd, [p.produto_id]: Math.max(0, ((_a2 = qtd[p.produto_id]) != null ? _a2 : 0) - 1) });
          },
          aoMais: () => {
            var _a2;
            return setQtd({ ...qtd, [p.produto_id]: ((_a2 = qtd[p.produto_id]) != null ? _a2 : 0) + 1 });
          }
        }
      ));
    })), /* @__PURE__ */ React.createElement(AreaTexto, { rotulo: "Observa\xE7\xE3o (opcional)", nome: "receber-texto", valor: texto, aoMudar: setTexto, linhas: 2, dica: "Ex.: o fornecedor n\xE3o tinha um dos produtos." }), /* @__PURE__ */ React.createElement("div", { className: "acoes-form" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "botao", onClick: aoVoltar }, "Voltar"), /* @__PURE__ */ React.createElement("button", { className: "botao botao-cheio", disabled: enviando }, diferente ? `Confirmar (${diferente} diferente${diferente > 1 ? "s" : ""})` : "Chegou tudo \u2014 confirmar")));
  }
  function agrupar(produtos) {
    const lista = [];
    const familias = {};
    for (const p of produtos) {
      if (p.familia) {
        const k = p.categoria + "|" + p.familia;
        if (!familias[k]) {
          familias[k] = { chave: "f" + k, titulo: p.familia, categoria: p.categoria, variantes: [] };
          lista.push(familias[k]);
        }
        familias[k].variantes.push(p);
      } else lista.push({ chave: "p" + p.id, titulo: p.nome, categoria: p.categoria, variantes: [p] });
    }
    return lista;
  }
  function LojaLimpeza({ casaId }) {
    const [loja, setLoja] = useState(null);
    const [carrinho, setCarrinho] = useState({});
    const [obs, setObs] = useState("");
    const [categoria, setCategoria] = useState("");
    const [busca, setBusca] = useState("");
    const [modo, setModo] = useState("loja");
    const [salvando, setSalvando] = useState("");
    const [erro, setErro] = useState("");
    const [enviando, setEnviando] = useState(false);
    const [aviso, setAviso] = useState("");
    const timer = useRef(void 0);
    const aplicar = useCallback((l) => {
      var _a, _b, _c, _d;
      setLoja(l);
      setCarrinho(Object.fromEntries(((_b = (_a = l.pedido) == null ? void 0 : _a.itens) != null ? _b : []).map((i) => [i.produto_id, i.quantidade])));
      setObs((_d = (_c = l.pedido) == null ? void 0 : _c.observacao) != null ? _d : "");
    }, []);
    useEffect(() => {
      api("GET", "/cns/loja?casa_id=" + casaId).then(aplicar).catch((e) => setErro(mensagemDe(e)));
    }, [casaId, aplicar]);
    const editavel = !!(loja == null ? void 0 : loja.acoes.includes("editar"));
    const porId = useMemo(() => {
      var _a;
      return Object.fromEntries(((_a = loja == null ? void 0 : loja.produtos) != null ? _a : []).map((p2) => [p2.id, p2]));
    }, [loja]);
    function salvar(novo, novaObs) {
      window.clearTimeout(timer.current);
      setSalvando("salvando");
      timer.current = window.setTimeout(() => {
        const itens = Object.entries(novo).map(([produto_id, quantidade]) => ({ produto_id: Number(produto_id), quantidade }));
        api("PUT", "/cns/loja", { casa_id: casaId, itens, observacao: novaObs }).then((l) => {
          setLoja(l);
          setSalvando("salvo");
          setErro("");
        }).catch((e) => {
          setErro(mensagemDe(e));
          setSalvando("");
        });
      }, 500);
    }
    function mudarQtd(p2, delta) {
      var _a;
      if (!editavel) return;
      const atual = (_a = carrinho[p2.id]) != null ? _a : 0;
      let q = Math.max(0, atual + delta);
      if (p2.max_por_pedido !== null) q = Math.min(q, p2.max_por_pedido);
      const novo = { ...carrinho, [p2.id]: q };
      if (q === 0) delete novo[p2.id];
      setCarrinho(novo);
      salvar(novo, obs);
    }
    async function enviar(e) {
      e.preventDefault();
      setErro("");
      setEnviando(true);
      try {
        window.clearTimeout(timer.current);
        const itens = Object.entries(carrinho).map(([produto_id, quantidade]) => ({ produto_id: Number(produto_id), quantidade }));
        const l = await api("PUT", "/cns/loja", { casa_id: casaId, itens, observacao: obs });
        await api("POST", `/cns/pedidos/${l.pedido.id}/acoes`, { acao: "enviar" });
        aplicar(await api("GET", "/cns/loja?casa_id=" + casaId));
        setModo("loja");
        setAviso("Pedido enviado! A orientadora do grupo faz a primeira an\xE1lise e depois a Coordena\xE7\xE3o CNS aprova.");
        window.scrollTo(0, 0);
      } catch (err) {
        setErro(mensagemDe(err));
      } finally {
        setEnviando(false);
      }
    }
    async function acao(nome, dados = {}) {
      if (!(loja == null ? void 0 : loja.pedido)) return;
      setErro("");
      setEnviando(true);
      try {
        await api("POST", `/cns/pedidos/${loja.pedido.id}/acoes`, { acao: nome, ...dados });
        aplicar(await api("GET", "/cns/loja?casa_id=" + casaId));
        setAviso(nome === "confirmar_recebimento" ? "Recebimento confirmado. Obrigado!" : "");
      } catch (err) {
        setErro(mensagemDe(err));
      } finally {
        setEnviando(false);
      }
    }
    const cartoes = useMemo(() => {
      var _a;
      return agrupar((_a = loja == null ? void 0 : loja.produtos) != null ? _a : []);
    }, [loja]);
    if (erro && !loja) return /* @__PURE__ */ React.createElement("main", { className: "pagina" }, /* @__PURE__ */ React.createElement(Topo, { titulo: "Pedido de limpeza", voltar: "/limpeza" }), /* @__PURE__ */ React.createElement(Aviso, null, erro));
    if (!loja) return /* @__PURE__ */ React.createElement("main", { className: "pagina" }, /* @__PURE__ */ React.createElement(Carregando, null));
    const c = loja.ciclo;
    const p = loja.pedido;
    const escolhidos = Object.entries(carrinho).filter(([id, q]) => q > 0 && porId[Number(id)]);
    const totalItens = escolhidos.reduce((a, [, q]) => a + q, 0);
    const tipos = escolhidos.length;
    const valorCarrinho = escolhidos.reduce((a, [id, q]) => {
      var _a;
      return a + ((_a = porId[Number(id)].preco_ref) != null ? _a : 0) * q;
    }, 0);
    const semPrecoCarrinho = escolhidos.filter(([id]) => porId[Number(id)].preco_ref === null).length;
    const termo = semAcento(busca.trim());
    const visiveis = cartoes.filter((k) => (!categoria || k.categoria === categoria) && (!termo || semAcento(k.titulo).includes(termo) || k.variantes.some((v) => semAcento(v.nome).includes(termo))));
    const categoriasUsadas = Object.entries(loja.categorias).filter(([k]) => loja.produtos.some((x) => x.categoria === k));
    if (!c) {
      return /* @__PURE__ */ React.createElement("main", { className: "pagina" }, /* @__PURE__ */ React.createElement(Topo, { titulo: "Pedido de limpeza", voltar: "/limpeza" }), /* @__PURE__ */ React.createElement(Aviso, { tipo: "info" }, "Nenhum pedido aberto no momento. A Coordena\xE7\xE3o CNS avisa quando abrir o pr\xF3ximo."));
    }
    if (!editavel) {
      return /* @__PURE__ */ React.createElement("main", { className: "pagina" }, /* @__PURE__ */ React.createElement(Topo, { titulo: "Pedido de limpeza", voltar: "/limpeza" }), aviso && /* @__PURE__ */ React.createElement(Aviso, { tipo: "ok" }, aviso), erro && /* @__PURE__ */ React.createElement(Aviso, null, erro), /* @__PURE__ */ React.createElement("section", { className: "cartao" }, /* @__PURE__ */ React.createElement("span", { className: "rotulo-pequeno" }, c.nome, " \xB7 ", loja.casa.nome), p ? /* @__PURE__ */ React.createElement("div", { className: "linha-selos" }, /* @__PURE__ */ React.createElement(SeloPedido, { status: p.status, nome: p.status_nome })) : /* @__PURE__ */ React.createElement("p", null, "Esta casa n\xE3o fez pedido neste ciclo."), !p && c.status === "aberto" && c.prazo_passou && /* @__PURE__ */ React.createElement("p", { className: "fraco" }, "O prazo terminou em ", dataDia(c.prazo), ". Fale com a orientadora do grupo."), (p == null ? void 0 : p.status) === "enviado" && /* @__PURE__ */ React.createElement("p", { className: "fraco" }, "Enviado por ", p.enviado_por, " em ", dataHora(p.enviado_em), ". ", p.tem_orientadora ? "A orientadora do grupo vai fazer a primeira an\xE1lise." : "A Coordena\xE7\xE3o CNS vai analisar."), (p == null ? void 0 : p.status) === "conferido" && /* @__PURE__ */ React.createElement("p", { className: "fraco" }, "A orientadora (", p.conferido_por, ") j\xE1 analisou. Falta a an\xE1lise final da Coordena\xE7\xE3o CNS."), (p == null ? void 0 : p.status) === "aprovado" && c.status !== "distribuido" && /* @__PURE__ */ React.createElement("p", { className: "fraco" }, "Aprovado. O material chega depois da compra."), (p == null ? void 0 : p.motivo) && /* @__PURE__ */ React.createElement("p", { className: "pre motivo-pedido" }, p.motivo), (p == null ? void 0 : p.acoes.includes("desfazer_envio")) && /* @__PURE__ */ React.createElement("button", { className: "botao botao-largo margem-cima", disabled: enviando, onClick: () => acao("desfazer_envio") }, /* @__PURE__ */ React.createElement(Icone, { nome: "editar" }), "Desfazer envio para corrigir")), (p == null ? void 0 : p.acoes.includes("confirmar_recebimento")) && /* @__PURE__ */ React.createElement(ConfirmarRecebimento, { enviando, aoConfirmar: (texto) => acao("confirmar_recebimento", { texto }) }), p && p.itens.length > 0 && /* @__PURE__ */ React.createElement(ItensDoPedido, { pedido: p }), p && /* @__PURE__ */ React.createElement(HistoricoPedido, { pedido: p }));
    }
    if (modo === "revisar") {
      return /* @__PURE__ */ React.createElement("main", { className: "pagina" }, /* @__PURE__ */ React.createElement(Topo, { titulo: "Revisar pedido" }), /* @__PURE__ */ React.createElement("button", { className: "botao-texto voltar-loja", onClick: () => setModo("loja") }, /* @__PURE__ */ React.createElement(Icone, { nome: "voltar", tamanho: 18 }), "Voltar aos produtos"), erro && /* @__PURE__ */ React.createElement(Aviso, null, erro), /* @__PURE__ */ React.createElement("form", { className: "cartao", onSubmit: enviar, noValidate: true }, /* @__PURE__ */ React.createElement("span", { className: "rotulo-pequeno" }, c.nome, " \xB7 ", loja.casa.nome), escolhidos.length === 0 ? /* @__PURE__ */ React.createElement(Vazio, null, "Nenhum produto escolhido ainda.") : /* @__PURE__ */ React.createElement("ul", { className: "revisao" }, escolhidos.map(([id, q]) => {
        const x = porId[Number(id)];
        return /* @__PURE__ */ React.createElement("li", { key: id }, /* @__PURE__ */ React.createElement(FotoProduto, { url: x.mini_url, categoria: x.categoria }), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, x.nome), /* @__PURE__ */ React.createElement("small", null, precoTexto(x.preco_ref, x.unidade), x.preco_ref !== null ? ` \xB7 ${reais(x.preco_ref * q)}` : "")), /* @__PURE__ */ React.createElement(Contador, { valor: q, aoMenos: () => mudarQtd(x, -1), aoMais: () => mudarQtd(x, 1), max: x.max_por_pedido, nome: x.nome }));
      })), /* @__PURE__ */ React.createElement("p", { className: "total-pedido" }, /* @__PURE__ */ React.createElement("span", null, "Total do pedido"), /* @__PURE__ */ React.createElement("strong", null, reais(valorCarrinho))), semPrecoCarrinho > 0 && /* @__PURE__ */ React.createElement("p", { className: "fraco" }, semPrecoCarrinho, " ", semPrecoCarrinho === 1 ? "produto ainda est\xE1" : "produtos ainda est\xE3o", " sem pre\xE7o e n\xE3o entra", semPrecoCarrinho === 1 ? "" : "m", " no total."), /* @__PURE__ */ React.createElement(AreaTexto, { rotulo: "Recado para a orientadora (opcional)", nome: "obs", valor: obs, aoMudar: (v) => {
        setObs(v);
        salvar(carrinho, v);
      }, linhas: 2 }), /* @__PURE__ */ React.createElement("button", { className: "botao botao-cheio botao-grande", disabled: enviando || escolhidos.length === 0 }, enviando ? "Enviando\u2026" : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Icone, { nome: "enviar" }), "Enviar pedido"))));
    }
    return /* @__PURE__ */ React.createElement("main", { className: "pagina pagina-larga pagina-loja" }, /* @__PURE__ */ React.createElement(Topo, { titulo: "Pedido de limpeza", voltar: "/limpeza" }), /* @__PURE__ */ React.createElement("p", { className: "contexto-casa" }, /* @__PURE__ */ React.createElement(Icone, { nome: "casas", tamanho: 18 }), loja.casa.nome, " \xB7 ", c.nome), /* @__PURE__ */ React.createElement("p", { className: "prazo-ciclo" + (diasAte(c.prazo) <= 2 ? " prazo-perto" : "") }, /* @__PURE__ */ React.createElement(Icone, { nome: "relogio", tamanho: 18 }), textoPrazo(c)), (p == null ? void 0 : p.status) === "devolvido" && /* @__PURE__ */ React.createElement(Aviso, { tipo: "info" }, "O pedido voltou para ajuste", p.motivo ? `: ${p.motivo}` : ".", " Ajuste e envie de novo."), c.observacao && /* @__PURE__ */ React.createElement(Aviso, { tipo: "info" }, c.observacao), erro && /* @__PURE__ */ React.createElement(Aviso, null, erro), /* @__PURE__ */ React.createElement("div", { className: "filtros" }, /* @__PURE__ */ React.createElement("label", { className: "busca" }, /* @__PURE__ */ React.createElement(Icone, { nome: "busca", tamanho: 18 }), /* @__PURE__ */ React.createElement("input", { type: "search", placeholder: `Procurar entre ${loja.produtos.length} produtos`, value: busca, onChange: (e) => setBusca(e.target.value), "aria-label": "Procurar produto" })), /* @__PURE__ */ React.createElement("div", { className: "pilulas", role: "group", "aria-label": "Categorias" }, /* @__PURE__ */ React.createElement("button", { className: categoria === "" ? "ativo" : "", onClick: () => setCategoria("") }, "Todos"), categoriasUsadas.map(([k, n]) => /* @__PURE__ */ React.createElement("button", { key: k, className: categoria === k ? "ativo" : "", onClick: () => setCategoria(k) }, n)))), visiveis.length === 0 && /* @__PURE__ */ React.createElement(Vazio, null, "Nenhum produto encontrado", busca ? ` para \u201C${busca}\u201D` : "", "."), /* @__PURE__ */ React.createElement("ul", { className: "vitrine" }, visiveis.map((k) => /* @__PURE__ */ React.createElement(CartaoProduto, { key: k.chave, cartao: k, carrinho, aoMudar: mudarQtd }))), /* @__PURE__ */ React.createElement("div", { className: "barra-carrinho", role: "region", "aria-label": "Seu pedido" }, /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, tipos === 0 ? "Carrinho vazio" : `${tipos} ${tipos === 1 ? "produto" : "produtos"} \xB7 ${totalItens} un. \xB7 ${reais(valorCarrinho)}`), /* @__PURE__ */ React.createElement("small", null, salvando === "salvando" ? "Salvando\u2026" : salvando === "salvo" ? "Salvo \u2713" : semPrecoCarrinho ? `${semPrecoCarrinho} sem pre\xE7o` : "Use + e \u2212")), /* @__PURE__ */ React.createElement("button", { className: "botao botao-cheio", disabled: tipos === 0, onClick: () => {
      setModo("revisar");
      window.scrollTo(0, 0);
    } }, /* @__PURE__ */ React.createElement(Icone, { nome: "carrinho" }), "Revisar e enviar")));
  }
  function CartaoProduto({ cartao, carrinho, aoMudar }) {
    var _a, _b;
    const vs = cartao.variantes;
    const [sel, setSel] = useState(() => {
      var _a2;
      return ((_a2 = vs.find((v) => carrinho[v.id])) != null ? _a2 : vs[0]).id;
    });
    const atual = (_a = vs.find((v) => v.id === sel)) != null ? _a : vs[0];
    const q = (_b = carrinho[atual.id]) != null ? _b : 0;
    const noCarrinho = vs.filter((v) => carrinho[v.id]);
    const varios = vs.length > 1;
    return /* @__PURE__ */ React.createElement("li", { className: noCarrinho.length ? "no-carrinho" : "" }, /* @__PURE__ */ React.createElement(FotoProduto, { url: atual.mini_url, categoria: atual.categoria, grande: true }), /* @__PURE__ */ React.createElement("div", { className: "vitrine-texto" }, /* @__PURE__ */ React.createElement("strong", null, cartao.titulo), /* @__PURE__ */ React.createElement("small", null, [atual.embalagem, atual.max_por_pedido !== null ? `at\xE9 ${atual.max_por_pedido}` : null].filter(Boolean).join(" \xB7 ")), /* @__PURE__ */ React.createElement("span", { className: "preco-produto" + (atual.preco_ref === null ? " sem" : "") }, precoTexto(atual.preco_ref, atual.unidade))), varios && /* @__PURE__ */ React.createElement("div", { className: "tamanhos", role: "group", "aria-label": `Tamanho de ${cartao.titulo}` }, vs.map((v) => /* @__PURE__ */ React.createElement("button", { key: v.id, type: "button", className: (v.id === atual.id ? "ativo" : "") + (carrinho[v.id] ? " tem" : ""), onClick: () => setSel(v.id), "aria-pressed": v.id === atual.id }, v.variacao, carrinho[v.id] ? /* @__PURE__ */ React.createElement("sup", null, carrinho[v.id]) : null))), q === 0 ? /* @__PURE__ */ React.createElement("button", { className: "botao botao-adicionar", onClick: () => aoMudar(atual, 1), "aria-label": `Adicionar ${atual.nome}` }, /* @__PURE__ */ React.createElement(Icone, { nome: "mais", tamanho: 20 }), varios ? `Adicionar n\xBA ${atual.variacao}` : "Adicionar") : /* @__PURE__ */ React.createElement(Contador, { valor: q, aoMenos: () => aoMudar(atual, -1), aoMais: () => aoMudar(atual, 1), max: atual.max_por_pedido, nome: atual.nome }), varios && noCarrinho.length > 0 && /* @__PURE__ */ React.createElement("small", { className: "fraco" }, "No pedido: ", noCarrinho.map((v) => `n\xBA ${v.variacao} (${carrinho[v.id]})`).join(", ")));
  }
  function Contador({ valor, aoMenos, aoMais, max, nome, semLixo }) {
    return /* @__PURE__ */ React.createElement("span", { className: "contador-qtd" }, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: aoMenos, disabled: semLixo && valor === 0, "aria-label": `Menos ${nome}` }, /* @__PURE__ */ React.createElement(Icone, { nome: valor === 1 && !semLixo ? "lixo" : "menos", tamanho: 20 })), /* @__PURE__ */ React.createElement("b", { "aria-live": "polite" }, valor), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: aoMais, disabled: max !== null && valor >= max, "aria-label": `Mais ${nome}` }, /* @__PURE__ */ React.createElement(Icone, { nome: "mais", tamanho: 20 })));
  }
  function ConfirmarRecebimento({ enviando, aoConfirmar }) {
    const [faltou, setFaltou] = useState(false);
    const [texto, setTexto] = useState("");
    return /* @__PURE__ */ React.createElement("section", { className: "cartao cartao-acoes sua-vez" }, /* @__PURE__ */ React.createElement("h2", null, "O material chegou?"), !faltou ? /* @__PURE__ */ React.createElement("div", { className: "botoes-acao" }, /* @__PURE__ */ React.createElement("button", { className: "botao botao-cheio", disabled: enviando, onClick: () => aoConfirmar("") }, /* @__PURE__ */ React.createElement(Icone, { nome: "certo" }), "Sim, chegou tudo"), /* @__PURE__ */ React.createElement("button", { className: "botao", onClick: () => setFaltou(true) }, "Chegou, mas faltou algo")) : /* @__PURE__ */ React.createElement("form", { onSubmit: (e) => {
      e.preventDefault();
      aoConfirmar(texto);
    }, noValidate: true }, /* @__PURE__ */ React.createElement(AreaTexto, { rotulo: "O que faltou ou veio diferente", nome: "faltou", valor: texto, aoMudar: setTexto, linhas: 2, obrigatorio: true }), /* @__PURE__ */ React.createElement("div", { className: "acoes-form" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "botao", onClick: () => setFaltou(false) }, "Voltar"), /* @__PURE__ */ React.createElement("button", { className: "botao botao-cheio", disabled: enviando || !texto.trim() }, "Confirmar"))));
  }
  function ItensDoPedido({ pedido }) {
    const ajustado = pedido.itens.some((i) => i.quantidade_aprovada !== null);
    return /* @__PURE__ */ React.createElement("section", { className: "cartao" }, /* @__PURE__ */ React.createElement("h2", null, "Itens ", /* @__PURE__ */ React.createElement("small", null, "(", pedido.itens.length, ")")), /* @__PURE__ */ React.createElement("ul", { className: "revisao" }, pedido.itens.map((i) => {
      var _a;
      return /* @__PURE__ */ React.createElement("li", { key: i.produto_id }, /* @__PURE__ */ React.createElement(FotoProduto, { url: i.mini_url, categoria: i.categoria }), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, i.nome), /* @__PURE__ */ React.createElement("small", null, precoTexto(i.preco, i.unidade), i.subtotal !== null ? ` \xB7 ${reais(i.subtotal)}` : "")), /* @__PURE__ */ React.createElement("span", { className: "qtd-final" }, ajustado && i.quantidade_aprovada !== null && i.quantidade_aprovada !== i.quantidade ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("s", null, i.quantidade), " ", /* @__PURE__ */ React.createElement("b", null, i.quantidade_aprovada)) : /* @__PURE__ */ React.createElement("b", null, (_a = i.quantidade_aprovada) != null ? _a : i.quantidade)));
    })), /* @__PURE__ */ React.createElement("p", { className: "total-pedido" }, /* @__PURE__ */ React.createElement("span", null, "Total", ajustado ? " (com os ajustes)" : ""), /* @__PURE__ */ React.createElement("strong", null, reais(pedido.total))), pedido.sem_preco > 0 && /* @__PURE__ */ React.createElement("p", { className: "fraco" }, pedido.sem_preco, " item(ns) sem pre\xE7o n\xE3o entra(m) no total."), pedido.observacao && /* @__PURE__ */ React.createElement("p", { className: "pre motivo-pedido" }, "Recado: ", pedido.observacao), pedido.recebimento_obs && /* @__PURE__ */ React.createElement("p", { className: "pre motivo-pedido" }, "No recebimento: ", pedido.recebimento_obs));
  }
  function HistoricoPedido({ pedido }) {
    if (!pedido.eventos.length) return null;
    return /* @__PURE__ */ React.createElement("section", { className: "cartao" }, /* @__PURE__ */ React.createElement("h2", null, "Hist\xF3rico"), /* @__PURE__ */ React.createElement("ol", { className: "linha-tempo" }, [...pedido.eventos].reverse().map((e) => {
      var _a, _b;
      return /* @__PURE__ */ React.createElement("li", { key: e.id, className: "ev-" + e.tipo }, /* @__PURE__ */ React.createElement("span", { className: "ev-icone" }, /* @__PURE__ */ React.createElement(Icone, { nome: e.tipo === "devolvido" || e.tipo === "fora_do_ciclo" || e.tipo === "faltou_na_entrega" ? "alerta" : ["aprovado", "conferido", "recebido"].includes(e.tipo) ? "certo" : "carrinho", tamanho: 16 })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("p", { className: "ev-cabeca" }, /* @__PURE__ */ React.createElement("strong", null, (_a = e.usuario) != null ? _a : "Sistema"), " ", ((_b = EVENTOS[e.tipo]) != null ? _b : e.tipo).toLowerCase()), e.texto && /* @__PURE__ */ React.createElement("p", { className: "ev-texto pre" }, e.texto), /* @__PURE__ */ React.createElement("time", { className: "fraco" }, dataHora(e.criado_em))));
    })));
  }
  function PedidosLimpeza() {
    var _a, _b, _c, _d;
    const [dados, setDados] = useState(null);
    const [so, setSo] = useState("todos");
    const [erro, setErro] = useState("");
    const [ciclos, setCiclos] = useState([]);
    const [cicloId, setCicloId] = useState("");
    useEffect(() => {
      api("GET", "/cns/ciclos").then(setCiclos).catch(() => {
      });
    }, []);
    useEffect(() => {
      api("GET", "/cns/pedidos" + (cicloId ? "?ciclo_id=" + cicloId : "")).then((d) => {
        setDados(d);
        setSo(d.itens.some((i) => i.para_mim) ? "mim" : "todos");
      }).catch((e) => setErro(mensagemDe(e)));
    }, [cicloId]);
    if (erro) return /* @__PURE__ */ React.createElement("main", { className: "pagina" }, /* @__PURE__ */ React.createElement(Topo, { titulo: "Pedidos de limpeza", voltar: "/limpeza" }), /* @__PURE__ */ React.createElement(Aviso, null, erro));
    if (!dados) return /* @__PURE__ */ React.createElement("main", { className: "pagina" }, /* @__PURE__ */ React.createElement(Carregando, null));
    const meus = dados.itens.filter((i) => i.para_mim).length;
    const lista = so === "mim" ? dados.itens.filter((i) => i.para_mim) : dados.itens;
    return /* @__PURE__ */ React.createElement("main", { className: "pagina" }, /* @__PURE__ */ React.createElement(Topo, { titulo: "Pedidos de limpeza", voltar: "/limpeza" }), dados.ciclo && /* @__PURE__ */ React.createElement("p", { className: "contexto" }, dados.ciclo.nome, " \xB7 ", textoPrazo(dados.ciclo)), ciclos.length > 1 && /* @__PURE__ */ React.createElement(
      Selecao,
      {
        rotulo: "Ciclo",
        nome: "ciclo-pedidos",
        valor: cicloId || String((_b = (_a = dados.ciclo) == null ? void 0 : _a.id) != null ? _b : ""),
        aoMudar: (v) => v && setCicloId(v),
        opcoes: ciclos.map((c) => ({ valor: String(c.id), texto: `${c.nome} \u2014 ${c.status_nome}` }))
      }
    ), dados.itens.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "pilulas margem-baixo", role: "group" }, /* @__PURE__ */ React.createElement("button", { className: so === "mim" ? "ativo" : "", onClick: () => setSo("mim") }, "Esperando voc\xEA", /* @__PURE__ */ React.createElement("span", { className: "contador" }, meus)), /* @__PURE__ */ React.createElement("button", { className: so === "todos" ? "ativo" : "", onClick: () => setSo("todos") }, "Todos (", dados.itens.length, ")")), dados.itens.length === 0 && /* @__PURE__ */ React.createElement(Vazio, null, "Nenhum pedido neste ciclo ainda."), dados.itens.length > 0 && lista.length === 0 && /* @__PURE__ */ React.createElement(Vazio, null, "Nada esperando voc\xEA agora."), lista.length > 0 && /* @__PURE__ */ React.createElement("ul", { className: "lista" }, lista.map((p) => /* @__PURE__ */ React.createElement("li", { key: p.id }, /* @__PURE__ */ React.createElement("a", { className: "item item-chamado" + (p.para_mim ? " para-mim" : ""), href: `#/limpeza/pedidos/${p.id}` }, /* @__PURE__ */ React.createElement("span", { className: "chamado-simbolo" }, /* @__PURE__ */ React.createElement(Icone, { nome: "carrinho" })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, p.casa.nome), /* @__PURE__ */ React.createElement("span", null, p.casa.grupo, " \xB7 ", p.qtd_itens, " ", p.qtd_itens === 1 ? "produto" : "produtos", " \xB7 ", p.qtd_total, " un.", p.valor !== null ? ` \xB7 ${reais(p.valor)}` : ""), /* @__PURE__ */ React.createElement("span", { className: "linha-selos" }, /* @__PURE__ */ React.createElement(SeloPedido, { status: p.status, nome: p.status_nome }), p.para_mim && /* @__PURE__ */ React.createElement("span", { className: "selo-vez" }, p.etapa_analise === "final" ? "An\xE1lise final" : "Sua vez"))), /* @__PURE__ */ React.createElement(Icone, { nome: "seta" }))))), !!((_c = dados.sem_pedido) == null ? void 0 : _c.length) && ((_d = dados.ciclo) == null ? void 0 : _d.status) === "aberto" && /* @__PURE__ */ React.createElement("section", { className: "bloco" }, /* @__PURE__ */ React.createElement("h2", null, "Ainda n\xE3o come\xE7aram o pedido (", dados.sem_pedido.length, ")"), /* @__PURE__ */ React.createElement("ul", { className: "lista lista-compacta" }, dados.sem_pedido.map((c) => /* @__PURE__ */ React.createElement("li", { key: c.id }, /* @__PURE__ */ React.createElement("a", { className: "item", href: `#/limpeza/loja/${c.id}` }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, c.nome), /* @__PURE__ */ React.createElement("span", null, c.grupo)), /* @__PURE__ */ React.createElement(Icone, { nome: "seta" })))))));
  }
  function ConferirPedido({ id }) {
    const [p, setP] = useState(null);
    const [qtd, setQtd] = useState({});
    const [devolvendo, setDevolvendo] = useState(false);
    const [texto, setTexto] = useState("");
    const [erro, setErro] = useState("");
    const [ok, setOk] = useState("");
    const [enviando, setEnviando] = useState(false);
    const aplicar = (x) => {
      setP(x);
      setQtd(Object.fromEntries(x.itens.map((i) => {
        var _a;
        return [i.produto_id, (_a = i.quantidade_aprovada) != null ? _a : i.quantidade];
      })));
    };
    useEffect(() => {
      api("GET", "/cns/pedidos/" + id).then(aplicar).catch((e) => setErro(mensagemDe(e)));
    }, [id]);
    async function excluir() {
      if (!p || !confirm(`Excluir o pedido de ${p.casa.nome} (${p.ciclo.nome})? Os itens e o hist\xF3rico do pedido s\xE3o apagados. N\xE3o d\xE1 para desfazer.`)) return;
      setErro("");
      setOk("");
      setEnviando(true);
      try {
        await api("DELETE", "/cns/pedidos/" + id);
        ir("/limpeza/pedidos");
      } catch (e) {
        setErro(mensagemDe(e));
        window.scrollTo(0, 0);
      } finally {
        setEnviando(false);
      }
    }
    async function acao(nome, dados) {
      setErro("");
      setOk("");
      setEnviando(true);
      try {
        const r = await api("POST", `/cns/pedidos/${id}/acoes`, { acao: nome, ...dados });
        aplicar(r);
        setDevolvendo(false);
        setTexto("");
        setOk(nome === "devolver" ? "Pedido devolvido para a casa." : r.status === "conferido" ? "Pronto! O pedido foi para a an\xE1lise final da Coordena\xE7\xE3o CNS." : r.status === "aprovado" ? "Pedido aprovado." : "");
        window.scrollTo(0, 0);
      } catch (e) {
        setErro(mensagemDe(e));
      } finally {
        setEnviando(false);
      }
    }
    if (erro && !p) return /* @__PURE__ */ React.createElement("main", { className: "pagina" }, /* @__PURE__ */ React.createElement(Topo, { titulo: "Pedido", voltar: "/limpeza/pedidos" }), /* @__PURE__ */ React.createElement(Aviso, null, erro));
    if (!p) return /* @__PURE__ */ React.createElement("main", { className: "pagina" }, /* @__PURE__ */ React.createElement(Carregando, null));
    const analisar = p.acoes.includes("aprovar");
    const final = p.etapa_analise === "final";
    const total = p.itens.reduce((a, i) => {
      var _a, _b, _c;
      return a + ((_a = i.preco) != null ? _a : 0) * (analisar ? (_b = qtd[i.produto_id]) != null ? _b : 0 : (_c = i.quantidade_aprovada) != null ? _c : i.quantidade);
    }, 0);
    return /* @__PURE__ */ React.createElement("main", { className: "pagina" }, /* @__PURE__ */ React.createElement(Topo, { titulo: p.casa.nome, voltar: "/limpeza/pedidos" }), /* @__PURE__ */ React.createElement("p", { className: "contexto" }, p.casa.grupo, " \xB7 ", p.ciclo.nome), ok && /* @__PURE__ */ React.createElement(Aviso, { tipo: "ok" }, ok), erro && /* @__PURE__ */ React.createElement(Aviso, null, erro), /* @__PURE__ */ React.createElement("section", { className: "cartao" + (analisar ? " cartao-acoes sua-vez" : "") }, /* @__PURE__ */ React.createElement("div", { className: "linha-selos" }, /* @__PURE__ */ React.createElement(SeloPedido, { status: p.status, nome: p.status_nome }), analisar && /* @__PURE__ */ React.createElement("span", { className: "selo-vez" }, final ? "An\xE1lise final" : "1\xAA an\xE1lise")), /* @__PURE__ */ React.createElement("ol", { className: "etapas-pedido" }, /* @__PURE__ */ React.createElement("li", { className: p.enviado_em ? "feito" : "" }, /* @__PURE__ */ React.createElement("b", null, "Casa"), /* @__PURE__ */ React.createElement("small", null, p.enviado_em ? `${p.enviado_por} \xB7 ${dataCurta(p.enviado_em)}` : "ainda n\xE3o enviou")), /* @__PURE__ */ React.createElement("li", { className: p.conferido_em && p.status !== "enviado" ? "feito" : p.status === "enviado" ? "agora" : "" }, /* @__PURE__ */ React.createElement("b", null, "Orientadora"), /* @__PURE__ */ React.createElement("small", null, p.conferido_em && p.status !== "enviado" ? `${p.conferido_por} \xB7 ${dataCurta(p.conferido_em)}` : p.tem_orientadora ? "1\xAA an\xE1lise" : "casa sem orientadora")), /* @__PURE__ */ React.createElement("li", { className: p.analisado_em && ["aprovado", "entregue"].includes(p.status) ? "feito" : p.status === "conferido" ? "agora" : "" }, /* @__PURE__ */ React.createElement("b", null, "Coordena\xE7\xE3o"), /* @__PURE__ */ React.createElement("small", null, p.analisado_em && ["aprovado", "entregue"].includes(p.status) ? `${p.analisado_por} \xB7 ${dataCurta(p.analisado_em)}` : "an\xE1lise final"))), p.observacao && /* @__PURE__ */ React.createElement("p", { className: "pre motivo-pedido" }, "Recado da casa: ", p.observacao), p.motivo && p.status !== "devolvido" && /* @__PURE__ */ React.createElement("p", { className: "pre motivo-pedido" }, "Observa\xE7\xE3o da an\xE1lise: ", p.motivo), p.estoque_casa_id && /* @__PURE__ */ React.createElement("p", null, /* @__PURE__ */ React.createElement("a", { href: `#/limpeza/estoque/${p.estoque_casa_id}` }, "Ver o estoque da casa")), analisar && /* @__PURE__ */ React.createElement("p", { className: "dica-passo" }, /* @__PURE__ */ React.createElement(Icone, { nome: "editar", tamanho: 16 }), "Confira as quantidades. Se precisar, ajuste com + e \u2212 antes de aprovar."), /* @__PURE__ */ React.createElement("ul", { className: "revisao" }, p.itens.map((i) => {
      var _a;
      return /* @__PURE__ */ React.createElement("li", { key: i.produto_id }, /* @__PURE__ */ React.createElement(FotoProduto, { url: i.mini_url, categoria: i.categoria }), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, i.nome), /* @__PURE__ */ React.createElement("small", null, "pediu ", i.quantidade, i.quantidade_aprovada !== null && i.quantidade_aprovada !== i.quantidade ? ` \xB7 ajustado para ${i.quantidade_aprovada}` : "", " \xB7 ", precoTexto(i.preco, i.unidade)), i.na_casa !== null && /* @__PURE__ */ React.createElement("small", { className: "na-casa" }, "Na casa: ", i.na_casa, i.contado_em ? ` \xB7 contado ${dataCurta(i.contado_em)}` : " \xB7 n\xE3o contado")), analisar ? /* @__PURE__ */ React.createElement(
        Contador,
        {
          valor: qtd[i.produto_id],
          nome: i.nome,
          max: null,
          aoMenos: () => setQtd({ ...qtd, [i.produto_id]: Math.max(0, qtd[i.produto_id] - 1) }),
          aoMais: () => setQtd({ ...qtd, [i.produto_id]: qtd[i.produto_id] + 1 })
        }
      ) : /* @__PURE__ */ React.createElement("span", { className: "qtd-final" }, i.quantidade_aprovada !== null && i.quantidade_aprovada !== i.quantidade ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("s", null, i.quantidade), " ", /* @__PURE__ */ React.createElement("b", null, i.quantidade_aprovada)) : /* @__PURE__ */ React.createElement("b", null, (_a = i.quantidade_aprovada) != null ? _a : i.quantidade)));
    })), /* @__PURE__ */ React.createElement("p", { className: "total-pedido" }, /* @__PURE__ */ React.createElement("span", null, "Total"), /* @__PURE__ */ React.createElement("strong", null, reais(total))), p.sem_preco > 0 && /* @__PURE__ */ React.createElement("p", { className: "fraco" }, p.sem_preco, " item(ns) sem pre\xE7o n\xE3o entra(m) no total."), analisar && !devolvendo && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(AreaTexto, { rotulo: "Observa\xE7\xE3o (opcional)", nome: "obs-analise", valor: texto, aoMudar: setTexto, linhas: 2 }), /* @__PURE__ */ React.createElement("div", { className: "botoes-acao margem-cima" }, /* @__PURE__ */ React.createElement(
      "button",
      {
        className: "botao botao-cheio",
        disabled: enviando,
        onClick: () => acao("aprovar", { texto, itens: Object.entries(qtd).map(([produto_id, q]) => ({ produto_id: Number(produto_id), quantidade_aprovada: q })) })
      },
      /* @__PURE__ */ React.createElement(Icone, { nome: "certo" }),
      final ? "Aprovar (an\xE1lise final)" : "Aprovar e enviar para a coordena\xE7\xE3o"
    ), /* @__PURE__ */ React.createElement("button", { className: "botao", onClick: () => setDevolvendo(true) }, "Devolver para a casa"))), devolvendo && /* @__PURE__ */ React.createElement("form", { className: "painel-acao", onSubmit: (e) => {
      e.preventDefault();
      acao("devolver", { texto });
    }, noValidate: true }, /* @__PURE__ */ React.createElement(AreaTexto, { rotulo: "O que a casa precisa ajustar", nome: "devolver", valor: texto, aoMudar: setTexto, linhas: 2, obrigatorio: true }), p.ciclo.prazo_passou && /* @__PURE__ */ React.createElement("p", { className: "fraco" }, "Aten\xE7\xE3o: o prazo j\xE1 passou. A casa s\xF3 consegue corrigir se voc\xEA estender o prazo do ciclo."), /* @__PURE__ */ React.createElement("div", { className: "acoes-form" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "botao", onClick: () => setDevolvendo(false) }, "Voltar"), /* @__PURE__ */ React.createElement("button", { className: "botao botao-perigo", disabled: enviando || texto.trim().length < 5 }, "Devolver"))), p.acoes.includes("confirmar_recebimento") && /* @__PURE__ */ React.createElement("button", { className: "botao botao-largo margem-cima", disabled: enviando, onClick: () => acao("confirmar_recebimento", {}) }, "Confirmar que a casa recebeu")), p.pode_excluir && /* @__PURE__ */ React.createElement("section", { className: "bloco" }, /* @__PURE__ */ React.createElement("h2", null, "Excluir pedido"), /* @__PURE__ */ React.createElement("p", { className: "fraco" }, "Apaga este pedido com os itens e o hist\xF3rico. O estoque que j\xE1 foi movimentado n\xE3o muda. ", p.ciclo.status === "aberto" ? "Com o ciclo aberto, a casa pode fazer um pedido novo." : ""), /* @__PURE__ */ React.createElement("button", { type: "button", className: "botao perigo", onClick: excluir, disabled: enviando }, /* @__PURE__ */ React.createElement(Icone, { nome: "lixo", tamanho: 18 }), "Excluir pedido")), /* @__PURE__ */ React.createElement(HistoricoPedido, { pedido: p }));
  }
  var SEM_FORNECEDOR = "Sem fornecedor";
  var ABAS = [
    { aba: "compra", titulo: "Lista de compra" },
    { aba: "gasto", titulo: "Gasto por casa" },
    { aba: "separacao", titulo: "Separa\xE7\xE3o" }
  ];
  function ConsolidadoLimpeza({ id, aba: abaInicial }) {
    const [c, setC] = useState(null);
    const [erro, setErro] = useState("");
    const [ok, setOk] = useState("");
    const [aba, setAbaEstado] = useState(ABAS.some((o) => o.aba === abaInicial) ? abaInicial : "compra");
    const setAba = (a) => {
      setAbaEstado(a);
      history.replaceState(null, "", `#/limpeza/consolidado/${id}/${a}`);
    };
    const [qtd, setQtd] = useState({});
    const [enviando, setEnviando] = useState(false);
    const [confirmar, setConfirmar] = useState(false);
    const aplicar = (r) => {
      setC(r);
      setQtd(Object.fromEntries(r.produtos.map((p) => [p.produto_id, String(p.comprar)])));
    };
    useEffect(() => {
      api("GET", `/cns/ciclos/${id}/consolidado`).then(aplicar).catch((e) => setErro(mensagemDe(e)));
    }, [id]);
    const editavel = !!(c == null ? void 0 : c.pode_editar_compra);
    const comprarDe = (p) => {
      var _a;
      return editavel ? Math.max(0, parseInt((_a = qtd[p.produto_id]) != null ? _a : "0", 10) || 0) : p.comprar;
    };
    const mudou = !!c && c.produtos.some((p) => comprarDe(p) !== p.comprar);
    const itensCorpo = () => {
      var _a;
      return ((_a = c == null ? void 0 : c.produtos) != null ? _a : []).map((p) => ({ produto_id: p.produto_id, quantidade: comprarDe(p) }));
    };
    async function fazer(f, msg) {
      setErro("");
      setOk("");
      setEnviando(true);
      try {
        await f();
        aplicar(await api("GET", `/cns/ciclos/${id}/consolidado`));
        setOk(msg);
        setConfirmar(false);
      } catch (e) {
        setErro(mensagemDe(e));
      } finally {
        setEnviando(false);
      }
    }
    const visiveis = useMemo(() => {
      var _a;
      return ((_a = c == null ? void 0 : c.produtos) != null ? _a : []).filter((p) => editavel || p.comprar > 0 || p.total > 0);
    }, [c, editavel]);
    const porFornecedor = useMemo(() => {
      var _a;
      const g = [];
      for (const p of visiveis) {
        const f = (_a = p.fornecedor) != null ? _a : SEM_FORNECEDOR;
        const ult = g[g.length - 1];
        if (ult && ult.fornecedor === f) ult.itens.push(p);
        else g.push({ fornecedor: f, itens: [p] });
      }
      return g;
    }, [visiveis]);
    function baixarPlanilha() {
      var _a;
      if (!c) return;
      const n = (v) => v === null ? "" : v.toFixed(2).replace(".", ",");
      const linhas = [[`Lista de compra \xB7 ${c.ciclo.nome}`], ["Fornecedor", "Produto", "Unidade", "Pedido pelas casas", "No DML Central", "M\xEDnimo", "Sugest\xE3o", "Comprar", "Pre\xE7o", "Subtotal"]];
      for (const p of c.produtos) {
        const q = comprarDe(p);
        if (q <= 0 && p.total <= 0) continue;
        linhas.push([(_a = p.fornecedor) != null ? _a : SEM_FORNECEDOR, p.nome, p.unidade, String(p.total), String(p.no_central), p.minimo_central === null ? "" : String(p.minimo_central), String(p.sugestao), String(q), n(p.preco_ref), n(p.preco_ref === null ? null : p.preco_ref * q)]);
      }
      linhas.push([], ["Gasto por casa"], ["Grupo", "Casa", "C\xF3digo", "Valor"]);
      for (const g of c.grupos) {
        for (const casa of g.casas) linhas.push([g.grupo, casa.casa, casa.codigo, n(casa.valor)]);
        linhas.push([g.grupo, "Total do grupo", "", n(g.valor)]);
      }
      linhas.push([], ["Separa\xE7\xE3o por casa"], ["Grupo", "Casa", "C\xF3digo", ...c.produtos.filter((p) => p.total > 0).map((p) => p.nome)]);
      for (const g of c.grupos) for (const casa of g.casas) linhas.push([g.grupo, casa.casa, casa.codigo, ...c.produtos.filter((p) => p.total > 0).map((p) => {
        var _a2;
        return String((_a2 = casa.itens[p.produto_id]) != null ? _a2 : "");
      })]);
      const csv = "\uFEFF" + linhas.map((l) => l.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(";")).join("\r\n");
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `limpeza-${c.ciclo.nome.replace(/[^\w-]+/g, "-")}.csv`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1e3);
    }
    if (erro && !c) return /* @__PURE__ */ React.createElement("main", { className: "pagina" }, /* @__PURE__ */ React.createElement(Topo, { titulo: "Consolida\xE7\xE3o", voltar: "/limpeza" }), /* @__PURE__ */ React.createElement(Aviso, null, erro));
    if (!c) return /* @__PURE__ */ React.createElement("main", { className: "pagina" }, /* @__PURE__ */ React.createElement(Carregando, null));
    const totalCompra = visiveis.reduce((a, p) => {
      var _a;
      return a + ((_a = p.preco_ref) != null ? _a : 0) * comprarDe(p);
    }, 0);
    const semPreco = visiveis.filter((p) => comprarDe(p) > 0 && p.preco_ref === null).length;
    const produtosPedidos = c.produtos.filter((p) => p.total > 0);
    const casasSeparacao = c.grupos.flatMap((g) => g.casas.map((casa) => ({ ...casa, grupo: g.grupo })));
    const datasCiclo = `Ciclo ${c.ciclo.nome}` + (c.ciclo.fechado_em ? ` \xB7 fechado em ${dataDia(c.ciclo.fechado_em)}` : ` \xB7 prazo ${dataDia(c.ciclo.prazo)}`);
    return /* @__PURE__ */ React.createElement("main", { className: "pagina pagina-larga pagina-consolidado" + (aba === "separacao" ? " imprimindo-separacao" : "") }, /* @__PURE__ */ React.createElement(Topo, { titulo: `Consolida\xE7\xE3o \xB7 ${c.ciclo.nome}`, voltar: "/limpeza" }), /* @__PURE__ */ React.createElement("p", { className: "contexto" }, c.casas, " ", c.casas === 1 ? "casa" : "casas", " com pedido aprovado \xB7 ", reais(c.valor_pedidos), " em pedidos \xB7 ", c.ciclo.status_nome), ok && /* @__PURE__ */ React.createElement(Aviso, { tipo: "ok" }, ok), erro && /* @__PURE__ */ React.createElement(Aviso, null, erro), c.ciclo.status === "aberto" && /* @__PURE__ */ React.createElement(Aviso, { tipo: "info" }, "O ciclo ainda est\xE1 aberto: estes n\xFAmeros ainda podem mudar. A lista de compra \xE9 montada depois de fechar."), editavel && /* @__PURE__ */ React.createElement(Aviso, { tipo: "info" }, "Confira a coluna ", /* @__PURE__ */ React.createElement("strong", null, "Comprar"), ". A sugest\xE3o \xE9 o que as casas pediram, mais o m\xEDnimo do DML Central, menos o que j\xE1 tem l\xE1. Ajuste o que precisar e libere para Compras."), c.ciclo.liberado_compras_em && /* @__PURE__ */ React.createElement(Aviso, { tipo: "ok" }, "Lista liberada para Compras em ", dataCurta(c.ciclo.liberado_compras_em), "."), /* @__PURE__ */ React.createElement("div", { className: "pilulas nao-imprimir", role: "group" }, ABAS.map((o) => /* @__PURE__ */ React.createElement("button", { key: o.aba, className: aba === o.aba ? "ativo" : "", onClick: () => setAba(o.aba) }, o.titulo))), /* @__PURE__ */ React.createElement("div", { className: "botoes-acao nao-imprimir margem-cima" }, aba === "separacao" ? /* @__PURE__ */ React.createElement("button", { className: "botao botao-cheio", onClick: () => window.print(), disabled: casasSeparacao.length === 0 }, /* @__PURE__ */ React.createElement(Icone, { nome: "imprimir" }), "Gerar PDF da separa\xE7\xE3o") : /* @__PURE__ */ React.createElement("button", { className: "botao", onClick: () => window.print() }, /* @__PURE__ */ React.createElement(Icone, { nome: "imprimir" }), "Imprimir"), /* @__PURE__ */ React.createElement("button", { className: "botao", onClick: baixarPlanilha }, /* @__PURE__ */ React.createElement(Icone, { nome: "baixar" }), "Baixar planilha (Excel)")), aba === "separacao" && casasSeparacao.length > 0 && /* @__PURE__ */ React.createElement("p", { className: "fraco nao-imprimir" }, "Sai uma p\xE1gina por Casa de Ora\xE7\xE3o (", casasSeparacao.length, " ", casasSeparacao.length === 1 ? "p\xE1gina" : "p\xE1ginas", "). Na janela que abrir, escolha ", /* @__PURE__ */ React.createElement("b", null, "Salvar como PDF"), " ou a impressora."), aba === "compra" && /* @__PURE__ */ React.createElement(React.Fragment, null, visiveis.length === 0 && /* @__PURE__ */ React.createElement(Vazio, null, "Nada para comprar neste ciclo."), porFornecedor.map((g) => {
      const sub = g.itens.reduce((a, p) => {
        var _a;
        return a + ((_a = p.preco_ref) != null ? _a : 0) * comprarDe(p);
      }, 0);
      return /* @__PURE__ */ React.createElement("section", { className: "cartao quebra-grupo", key: g.fornecedor }, /* @__PURE__ */ React.createElement("div", { className: "cartao-cabeca" }, /* @__PURE__ */ React.createElement("h2", null, g.fornecedor), /* @__PURE__ */ React.createElement("strong", null, reais(sub))), /* @__PURE__ */ React.createElement("div", { className: "tabela-rolagem" }, /* @__PURE__ */ React.createElement("table", { className: "tabela tabela-compra" }, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", null, "Produto"), /* @__PURE__ */ React.createElement("th", { className: "num" }, "Pedido"), /* @__PURE__ */ React.createElement("th", { className: "num" }, "No DML"), /* @__PURE__ */ React.createElement("th", { className: "num" }, "Sugest\xE3o"), /* @__PURE__ */ React.createElement("th", { className: "num" }, "Comprar"), /* @__PURE__ */ React.createElement("th", { className: "num" }, "Pre\xE7o"), /* @__PURE__ */ React.createElement("th", { className: "num" }, "Subtotal"))), /* @__PURE__ */ React.createElement("tbody", null, g.itens.map((p) => {
        var _a;
        const q = comprarDe(p);
        return /* @__PURE__ */ React.createElement("tr", { key: p.produto_id, className: (q === 0 ? "zerado" : "") + (editavel && q !== p.comprar ? " alterado" : "") }, /* @__PURE__ */ React.createElement("td", null, /* @__PURE__ */ React.createElement("strong", null, p.nome), /* @__PURE__ */ React.createElement("small", null, p.unidade, p.minimo_central !== null ? ` \xB7 m\xEDnimo ${p.minimo_central}` : "")), /* @__PURE__ */ React.createElement("td", { className: "num" }, p.total), /* @__PURE__ */ React.createElement("td", { className: "num" }, p.no_central), /* @__PURE__ */ React.createElement("td", { className: "num" }, p.sugestao), /* @__PURE__ */ React.createElement("td", { className: "num" }, editavel ? /* @__PURE__ */ React.createElement(
          "input",
          {
            className: "qtd-compra",
            inputMode: "numeric",
            value: (_a = qtd[p.produto_id]) != null ? _a : "",
            "aria-label": `Comprar ${p.nome}`,
            onChange: (e) => setQtd({ ...qtd, [p.produto_id]: e.target.value.replace(/\D/g, "") })
          }
        ) : /* @__PURE__ */ React.createElement("b", null, q)), /* @__PURE__ */ React.createElement("td", { className: "num" }, p.preco_ref !== null ? reais(p.preco_ref) : "\u2014"), /* @__PURE__ */ React.createElement("td", { className: "num" }, p.preco_ref !== null ? reais(p.preco_ref * q) : "\u2014"));
      })))));
    }), visiveis.length > 0 && /* @__PURE__ */ React.createElement("section", { className: "cartao" }, /* @__PURE__ */ React.createElement("p", { className: "total-pedido" }, /* @__PURE__ */ React.createElement("span", null, "Total estimado da compra", semPreco ? ` (${semPreco} sem pre\xE7o)` : ""), /* @__PURE__ */ React.createElement("strong", null, reais(totalCompra))), editavel && !confirmar && /* @__PURE__ */ React.createElement("div", { className: "botoes-acao nao-imprimir" }, /* @__PURE__ */ React.createElement("button", { className: "botao", disabled: enviando || !mudou, onClick: () => fazer(() => api("PUT", `/cns/ciclos/${id}/compra`, { itens: itensCorpo() }), "Lista salva.") }, "Salvar lista"), /* @__PURE__ */ React.createElement("button", { className: "botao botao-cheio", disabled: enviando, onClick: () => setConfirmar(true) }, /* @__PURE__ */ React.createElement(Icone, { nome: "enviar" }), "Liberar para Compras")), confirmar && /* @__PURE__ */ React.createElement("div", { className: "painel-acao nao-imprimir" }, /* @__PURE__ */ React.createElement("p", null, "Compras vai receber a lista com ", visiveis.filter((p) => comprarDe(p) > 0).length, " produto(s), separada por fornecedor. At\xE9 Compras registrar a compra, voc\xEA ainda pode reabrir."), /* @__PURE__ */ React.createElement("div", { className: "acoes-form" }, /* @__PURE__ */ React.createElement("button", { className: "botao", onClick: () => setConfirmar(false) }, "Voltar"), /* @__PURE__ */ React.createElement("button", { className: "botao botao-cheio", disabled: enviando, onClick: () => fazer(() => api("POST", `/cns/ciclos/${id}/acoes`, { acao: "liberar_compras", itens: itensCorpo() }), "Lista liberada para Compras.") }, "Liberar"))), c.pode_reabrir && /* @__PURE__ */ React.createElement("button", { className: "botao margem-cima nao-imprimir", disabled: enviando, onClick: () => fazer(() => api("POST", `/cns/ciclos/${id}/acoes`, { acao: "reabrir_consolidacao" }), "Consolida\xE7\xE3o reaberta: Compras n\xE3o v\xEA mais como liberada.") }, /* @__PURE__ */ React.createElement(Icone, { nome: "editar" }), "Reabrir a consolida\xE7\xE3o"))), aba === "gasto" && /* @__PURE__ */ React.createElement(React.Fragment, null, c.grupos.length === 0 && /* @__PURE__ */ React.createElement(Vazio, null, "Nenhum pedido aprovado neste ciclo."), c.grupos.map((g) => /* @__PURE__ */ React.createElement("section", { className: "cartao quebra-grupo", key: g.grupo }, /* @__PURE__ */ React.createElement("div", { className: "cartao-cabeca" }, /* @__PURE__ */ React.createElement("h2", null, g.grupo), /* @__PURE__ */ React.createElement("strong", null, reais(g.valor))), /* @__PURE__ */ React.createElement("table", { className: "tabela" }, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", null, "Casa de Ora\xE7\xE3o"), /* @__PURE__ */ React.createElement("th", { className: "num" }, "Itens"), /* @__PURE__ */ React.createElement("th", { className: "num" }, "Valor"))), /* @__PURE__ */ React.createElement("tbody", null, g.casas.map((casa) => /* @__PURE__ */ React.createElement("tr", { key: casa.casa_id }, /* @__PURE__ */ React.createElement("td", null, /* @__PURE__ */ React.createElement("strong", null, casa.casa), /* @__PURE__ */ React.createElement("small", null, casa.codigo, casa.sem_preco ? ` \xB7 ${casa.sem_preco} sem pre\xE7o` : "")), /* @__PURE__ */ React.createElement("td", { className: "num" }, Object.values(casa.itens).reduce((a, b) => a + b, 0)), /* @__PURE__ */ React.createElement("td", { className: "num" }, reais(casa.valor)))))))), c.grupos.length > 0 && /* @__PURE__ */ React.createElement("section", { className: "cartao" }, /* @__PURE__ */ React.createElement("p", { className: "total-pedido" }, /* @__PURE__ */ React.createElement("span", null, "Total dos pedidos do setor"), /* @__PURE__ */ React.createElement("strong", null, reais(c.valor_pedidos))))), aba === "separacao" && casasSeparacao.length === 0 && /* @__PURE__ */ React.createElement(Vazio, null, "Nenhum pedido aprovado neste ciclo."), aba === "separacao" && casasSeparacao.map((casa) => {
      const itens = produtosPedidos.filter((p) => casa.itens[p.produto_id]);
      return /* @__PURE__ */ React.createElement("section", { className: "cartao etiqueta-casa", key: casa.casa_id }, /* @__PURE__ */ React.createElement("header", { className: "etiqueta-cabeca" }, /* @__PURE__ */ React.createElement("h2", null, "Casa de ora\xE7\xE3o ", casa.casa), /* @__PURE__ */ React.createElement("p", null, casa.grupo, casa.codigo ? ` \xB7 ${casa.codigo}` : ""), /* @__PURE__ */ React.createElement("p", { className: "etiqueta-ciclo" }, datasCiclo)), /* @__PURE__ */ React.createElement("table", { className: "tabela tabela-etiqueta" }, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", { className: "col-check", "aria-label": "Separado" }), /* @__PURE__ */ React.createElement("th", null, "Produto"), /* @__PURE__ */ React.createElement("th", { className: "num" }, "Quantidade"))), /* @__PURE__ */ React.createElement("tbody", null, itens.map((p) => /* @__PURE__ */ React.createElement("tr", { key: p.produto_id }, /* @__PURE__ */ React.createElement("td", { className: "col-check" }, /* @__PURE__ */ React.createElement("span", { className: "caixa-check", "aria-hidden": "true" })), /* @__PURE__ */ React.createElement("td", null, /* @__PURE__ */ React.createElement("strong", null, p.nome), p.embalagem && /* @__PURE__ */ React.createElement("small", null, p.embalagem)), /* @__PURE__ */ React.createElement("td", { className: "num" }, /* @__PURE__ */ React.createElement("b", null, casa.itens[p.produto_id]), " ", /* @__PURE__ */ React.createElement("small", null, p.unidade))))), /* @__PURE__ */ React.createElement("tfoot", null, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("td", null), /* @__PURE__ */ React.createElement("td", { colSpan: 2 }, itens.length, " ", itens.length === 1 ? "produto" : "produtos")))), /* @__PURE__ */ React.createElement("p", { className: "etiqueta-rodape" }, "Separado por: ____________________ \xA0 Conferido por: ____________________"));
    }));
  }
  function CatalogoLimpeza() {
    var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k;
    const [produtos, setProdutos] = useState(null);
    const [categorias, setCategorias] = useState({});
    const [editando, setEditando] = useState(null);
    const [busca, setBusca] = useState("");
    const [fornecedor, setFornecedor] = useState("");
    const [erros, setErros] = useState({});
    const [erro, setErro] = useState("");
    const carregar = () => api("GET", "/cns/produtos?todos=1").then((r) => {
      setProdutos(r.produtos);
      setCategorias(r.categorias);
    }).catch((e) => setErro(mensagemDe(e)));
    useEffect(() => {
      carregar();
    }, []);
    async function salvar(e) {
      var _a2, _b2, _c2, _d2, _e2, _f2, _g2;
      e.preventDefault();
      if (!editando) return;
      setErro("");
      setErros({});
      const corpo = {
        nome: editando.nome,
        embalagem: editando.embalagem,
        unidade: editando.unidade,
        categoria: editando.categoria,
        codigo: editando.codigo,
        fornecedor: (_a2 = editando.fornecedor) != null ? _a2 : "",
        familia: (_b2 = editando.familia) != null ? _b2 : "",
        variacao: (_c2 = editando.variacao) != null ? _c2 : "",
        preco_ref: (_d2 = editando.preco) != null ? _d2 : "",
        max_por_pedido: (_e2 = editando.max) != null ? _e2 : "",
        minimo_central: (_f2 = editando.min) != null ? _f2 : "",
        ativo: (_g2 = editando.ativo) != null ? _g2 : true
      };
      try {
        await api(editando.id ? "PUT" : "POST", editando.id ? `/cns/produtos/${editando.id}` : "/cns/produtos", corpo);
        setEditando(null);
        carregar();
      } catch (err) {
        setErro(mensagemDe(err));
        setErros(camposDe(err));
      }
    }
    async function foto(p, arquivo) {
      if (!arquivo) return;
      setErro("");
      try {
        await api("POST", `/cns/produtos/${p.id}/foto`, { arquivo: await reduzirImagem(arquivo), nome: arquivo.name });
        carregar();
      } catch (err) {
        setErro(mensagemDe(err));
      }
    }
    const abrir = (p) => setEditando(p ? { ...p, preco: p.preco_ref !== null ? String(p.preco_ref).replace(".", ",") : "", max: p.max_por_pedido !== null ? String(p.max_por_pedido) : "", min: p.minimo_central !== null ? String(p.minimo_central) : "" } : { nome: "", embalagem: "", unidade: "unidade", categoria: "limpeza", codigo: "", fornecedor: fornecedor || "", familia: "", variacao: "", preco: "", max: "", ativo: true });
    const m = (k) => (v) => setEditando((x) => ({ ...x, [k]: v }));
    const fornecedores = [...new Set((produtos != null ? produtos : []).map((p) => p.fornecedor).filter((f) => !!f))].sort((a, b) => a.localeCompare(b, "pt-BR"));
    const termo = semAcento(busca.trim());
    const lista = (produtos != null ? produtos : []).filter((p) => (!fornecedor || (fornecedor === "-" ? !p.fornecedor : p.fornecedor === fornecedor)) && (!termo || semAcento(p.nome).includes(termo)));
    const semPreco = (produtos != null ? produtos : []).filter((p) => p.ativo && p.preco_ref === null).length;
    return /* @__PURE__ */ React.createElement("main", { className: "pagina" }, /* @__PURE__ */ React.createElement(Topo, { titulo: "Cat\xE1logo de limpeza", voltar: "/limpeza", acao: !editando && /* @__PURE__ */ React.createElement("button", { className: "botao botao-cheio botao-pequeno", onClick: () => abrir() }, /* @__PURE__ */ React.createElement(Icone, { nome: "mais", tamanho: 18 }), "Novo") }), /* @__PURE__ */ React.createElement("p", { className: "contexto" }, "\xC9 o que aparece na loja das casas, com o pre\xE7o. Fotos ajudam muito quem tem pouca pr\xE1tica."), semPreco > 0 && !editando && /* @__PURE__ */ React.createElement(Aviso, { tipo: "info" }, semPreco, " ", semPreco === 1 ? "produto da loja est\xE1" : "produtos da loja est\xE3o", " sem pre\xE7o. A casa v\xEA \u201CSem pre\xE7o\u201D e o item n\xE3o entra no total."), erro && !editando && /* @__PURE__ */ React.createElement(Aviso, null, erro), editando && /* @__PURE__ */ React.createElement("form", { className: "cartao painel-form", onSubmit: salvar, noValidate: true }, erro && /* @__PURE__ */ React.createElement(Aviso, null, erro), /* @__PURE__ */ React.createElement(Campo, { rotulo: "Nome", nome: "p-nome", valor: (_a = editando.nome) != null ? _a : "", aoMudar: m("nome"), erro: erros.nome, obrigatorio: true }), /* @__PURE__ */ React.createElement("div", { className: "duas-colunas" }, /* @__PURE__ */ React.createElement(Campo, { rotulo: "Fornecedor", nome: "p-forn", valor: (_b = editando.fornecedor) != null ? _b : "", aoMudar: m("fornecedor"), erro: erros.fornecedor, dica: "A lista de compra sai separada por fornecedor. A casa n\xE3o v\xEA." }), /* @__PURE__ */ React.createElement("div", { className: "campo" + (erros.categoria ? " campo-erro" : "") }, /* @__PURE__ */ React.createElement("label", { htmlFor: "p-cat" }, "Categoria"), /* @__PURE__ */ React.createElement("select", { id: "p-cat", value: editando.categoria, onChange: (e) => m("categoria")(e.target.value) }, Object.entries(categorias).map(([k, n]) => /* @__PURE__ */ React.createElement("option", { key: k, value: k }, n))))), /* @__PURE__ */ React.createElement("div", { className: "duas-colunas" }, /* @__PURE__ */ React.createElement(Campo, { rotulo: "Embalagem", nome: "p-emb", valor: (_c = editando.embalagem) != null ? _c : "", aoMudar: m("embalagem"), erro: erros.embalagem, dica: "Ex.: gal\xE3o 5 L, caixa com 8 rolos" }), /* @__PURE__ */ React.createElement(Campo, { rotulo: "Unidade", nome: "p-un", valor: (_d = editando.unidade) != null ? _d : "", aoMudar: m("unidade"), erro: erros.unidade, dica: "Ex.: gal\xE3o, caixa, pacote, par", obrigatorio: true })), /* @__PURE__ */ React.createElement("div", { className: "duas-colunas" }, /* @__PURE__ */ React.createElement(Campo, { rotulo: "Produto com tamanho: nome comum", nome: "p-fam", valor: (_e = editando.familia) != null ? _e : "", aoMudar: m("familia"), erro: erros.familia, dica: "Ex.: Bota de borracha. Os tamanhos aparecem juntos na loja." }), /* @__PURE__ */ React.createElement(Campo, { rotulo: "Tamanho", nome: "p-var", valor: (_f = editando.variacao) != null ? _f : "", aoMudar: m("variacao"), erro: erros.variacao, dica: "Ex.: 38, P, M, G" })), /* @__PURE__ */ React.createElement("div", { className: "duas-colunas" }, /* @__PURE__ */ React.createElement(Campo, { rotulo: "Pre\xE7o (R$)", nome: "p-preco", valor: (_g = editando.preco) != null ? _g : "", aoMudar: m("preco"), erro: erros.preco_ref, inputMode: "decimal", dica: "A casa v\xEA na loja. Pedidos j\xE1 enviados guardam o pre\xE7o da \xE9poca." }), /* @__PURE__ */ React.createElement(Campo, { rotulo: "M\xE1ximo por pedido", nome: "p-max", valor: (_h = editando.max) != null ? _h : "", aoMudar: m("max"), erro: erros.max_por_pedido, inputMode: "numeric", dica: "Deixe vazio para sem limite." }), /* @__PURE__ */ React.createElement(Campo, { rotulo: "Estoque m\xEDnimo no Central", nome: "p-min", valor: (_i = editando.min) != null ? _i : "", aoMudar: m("min"), erro: erros.minimo_central, inputMode: "numeric", dica: "Entra na sugest\xE3o de compra para repor o DML Central." })), /* @__PURE__ */ React.createElement(Campo, { rotulo: "C\xF3digo (opcional)", nome: "p-cod", valor: (_j = editando.codigo) != null ? _j : "", aoMudar: m("codigo"), erro: erros.codigo }), editando.id && /* @__PURE__ */ React.createElement("label", { className: "caixa" }, /* @__PURE__ */ React.createElement("input", { type: "checkbox", checked: (_k = editando.ativo) != null ? _k : true, onChange: (e) => setEditando({ ...editando, ativo: e.target.checked }) }), "Aparece na loja"), /* @__PURE__ */ React.createElement("div", { className: "acoes-form" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "botao", onClick: () => setEditando(null) }, "Cancelar"), /* @__PURE__ */ React.createElement("button", { className: "botao botao-cheio" }, "Salvar"))), !produtos && /* @__PURE__ */ React.createElement(Carregando, null), produtos && !editando && /* @__PURE__ */ React.createElement("div", { className: "filtros filtros-linha" }, /* @__PURE__ */ React.createElement("label", { className: "busca" }, /* @__PURE__ */ React.createElement(Icone, { nome: "busca", tamanho: 18 }), /* @__PURE__ */ React.createElement("input", { type: "search", placeholder: "Procurar produto", value: busca, onChange: (e) => setBusca(e.target.value), "aria-label": "Procurar produto" })), /* @__PURE__ */ React.createElement("select", { value: fornecedor, onChange: (e) => setFornecedor(e.target.value), "aria-label": "Fornecedor", className: "filtro-select" }, /* @__PURE__ */ React.createElement("option", { value: "" }, "Todos os fornecedores (", produtos.length, ")"), fornecedores.map((f) => /* @__PURE__ */ React.createElement("option", { key: f, value: f }, f)), /* @__PURE__ */ React.createElement("option", { value: "-" }, "Sem fornecedor"))), produtos && lista.length === 0 && /* @__PURE__ */ React.createElement(Vazio, null, "Nenhum produto encontrado."), /* @__PURE__ */ React.createElement("ul", { className: "lista" }, lista.map((p) => /* @__PURE__ */ React.createElement("li", { key: p.id, className: "item item-produto" }, /* @__PURE__ */ React.createElement("label", { className: "foto-trocar", title: "Trocar foto" }, /* @__PURE__ */ React.createElement(FotoProduto, { url: p.mini_url, categoria: p.categoria }), /* @__PURE__ */ React.createElement("input", { type: "file", accept: "image/*", hidden: true, onChange: (e) => {
      var _a2;
      foto(p, (_a2 = e.target.files) == null ? void 0 : _a2[0]);
      e.target.value = "";
    } }), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement(Icone, { nome: "camera", tamanho: 14 }))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, p.nome, !p.ativo && /* @__PURE__ */ React.createElement("em", { className: "selo" }, "fora da loja")), /* @__PURE__ */ React.createElement("span", null, [p.fornecedor, categorias[p.categoria], p.unidade, p.max_por_pedido !== null ? `at\xE9 ${p.max_por_pedido}` : null, p.no_central !== null ? `${p.no_central} no Central` : null].filter(Boolean).join(" \xB7 ")), /* @__PURE__ */ React.createElement("span", { className: p.preco_ref === null ? "fraco" : "" }, p.preco_ref !== null ? reais(p.preco_ref) : "Sem pre\xE7o")), /* @__PURE__ */ React.createElement("button", { className: "botao botao-pequeno", onClick: () => {
      abrir(p);
      window.scrollTo(0, 0);
    } }, "Editar")))));
  }
  function CiclosLimpeza() {
    const [lista, setLista] = useState(null);
    const [erro, setErro] = useState("");
    useEffect(() => {
      api("GET", "/cns/ciclos").then(setLista).catch((e) => setErro(mensagemDe(e)));
    }, []);
    return /* @__PURE__ */ React.createElement("main", { className: "pagina" }, /* @__PURE__ */ React.createElement(Topo, { titulo: "Ciclos de pedido", voltar: "/limpeza" }), erro && /* @__PURE__ */ React.createElement(Aviso, null, erro), !lista && !erro && /* @__PURE__ */ React.createElement(Carregando, null), lista && lista.length === 0 && /* @__PURE__ */ React.createElement(Vazio, null, "Nenhum ciclo ainda."), /* @__PURE__ */ React.createElement("ul", { className: "lista" }, lista == null ? void 0 : lista.map((c) => {
      var _a;
      return /* @__PURE__ */ React.createElement("li", { key: c.id }, /* @__PURE__ */ React.createElement("a", { className: "item", href: `#/limpeza/consolidado/${c.id}` }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, c.nome, c.automatico && /* @__PURE__ */ React.createElement("em", { className: "selo" }, "autom\xE1tico")), /* @__PURE__ */ React.createElement("span", null, c.status_nome, " \xB7 prazo ", dataDia(c.prazo)), /* @__PURE__ */ React.createElement("span", { className: "fraco" }, Object.values((_a = c.pedidos) != null ? _a : {}).reduce((a, b) => a + b, 0), " pedidos", c.valor_compra !== null ? ` \xB7 compra ${reais(c.valor_compra)}` : "")), /* @__PURE__ */ React.createElement(Icone, { nome: "seta" })));
    })));
  }

  // telas/Estoque.tsx
  function quando(s) {
    return s ? `contado ${dataCurta(s)}` : "ainda n\xE3o contado";
  }
  function ListaEstoques() {
    const [d, setD] = useState(null);
    const [busca, setBusca] = useState("");
    const [erro, setErro] = useState("");
    useEffect(() => {
      api("GET", "/estoque/locais").then(setD).catch((e) => setErro(mensagemDe(e)));
    }, []);
    if (erro) return /* @__PURE__ */ React.createElement("main", { className: "pagina" }, /* @__PURE__ */ React.createElement(Topo, { titulo: "Estoque", voltar: "/limpeza" }), /* @__PURE__ */ React.createElement(Aviso, null, erro));
    if (!d) return /* @__PURE__ */ React.createElement("main", { className: "pagina" }, /* @__PURE__ */ React.createElement(Carregando, null));
    const casas = d.casas.filter((c) => {
      var _a, _b;
      return !busca || ((_b = (_a = c.casa) == null ? void 0 : _a.nome) != null ? _b : "").toLowerCase().includes(busca.toLowerCase());
    });
    return /* @__PURE__ */ React.createElement("main", { className: "pagina" }, /* @__PURE__ */ React.createElement(Topo, { titulo: "Estoque de limpeza", voltar: "/limpeza" }), d.central && /* @__PURE__ */ React.createElement("a", { className: "cartao cartao-link" + (d.central.abaixo_minimo.length ? " alerta-borda" : ""), href: `#/limpeza/estoque/${d.central.id}` }, /* @__PURE__ */ React.createElement(Icone, { nome: "balde" }), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, "DML Central"), /* @__PURE__ */ React.createElement("small", null, d.central.produtos, " produtos \xB7 ", d.central.unidades, " unidades \xB7 ", d.central.ultima_contagem ? `contado ${dataCurta(d.central.ultima_contagem)}` : "ainda n\xE3o contado"), d.central.abaixo_minimo.length > 0 && /* @__PURE__ */ React.createElement("small", { className: "texto-alerta" }, "Abaixo do m\xEDnimo: ", d.central.abaixo_minimo.map((a) => `${a.nome} (${a.quantidade}/${a.minimo})`).join(", "))), /* @__PURE__ */ React.createElement(Icone, { nome: "seta" })), /* @__PURE__ */ React.createElement("section", { className: "bloco" }, /* @__PURE__ */ React.createElement("h2", null, d.casas.length === 1 ? "DML da casa" : `DMLs das casas (${d.casas.length})`), d.casas.length > 6 && /* @__PURE__ */ React.createElement("label", { className: "busca margem-baixo" }, /* @__PURE__ */ React.createElement(Icone, { nome: "busca", tamanho: 18 }), /* @__PURE__ */ React.createElement("input", { type: "search", placeholder: "Buscar casa", value: busca, onChange: (e) => setBusca(e.target.value), "aria-label": "Buscar casa" })), casas.length === 0 && /* @__PURE__ */ React.createElement(Vazio, null, "Nenhuma casa."), /* @__PURE__ */ React.createElement("ul", { className: "lista" }, casas.map((l) => {
      var _a, _b;
      return /* @__PURE__ */ React.createElement("li", { key: l.id }, /* @__PURE__ */ React.createElement("a", { className: "item", href: `#/limpeza/estoque/${l.id}` }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, (_a = l.casa) == null ? void 0 : _a.nome), /* @__PURE__ */ React.createElement("span", null, (_b = l.casa) == null ? void 0 : _b.grupo, " \xB7 ", l.unidades, " ", l.unidades === 1 ? "unidade" : "unidades", " em estoque"), /* @__PURE__ */ React.createElement("span", { className: "fraco" + (!l.ultima_contagem ? " texto-aguarda" : "") }, quando(l.ultima_contagem))), /* @__PURE__ */ React.createElement(Icone, { nome: "seta" })));
    }))));
  }
  function EstoqueDetalhe({ id }) {
    var _a, _b, _c;
    const [d, setD] = useState(null);
    const [modo, setModo] = useState("ver");
    const [aviso, setAviso] = useState("");
    const [erro, setErro] = useState("");
    useEffect(() => {
      api("GET", "/estoque/locais/" + id).then(setD).catch((e) => setErro(mensagemDe(e)));
    }, [id]);
    if (erro && !d) return /* @__PURE__ */ React.createElement("main", { className: "pagina" }, /* @__PURE__ */ React.createElement(Topo, { titulo: "Estoque", voltar: "/limpeza/estoque" }), /* @__PURE__ */ React.createElement(Aviso, null, erro));
    if (!d) return /* @__PURE__ */ React.createElement("main", { className: "pagina" }, /* @__PURE__ */ React.createElement(Carregando, null));
    const titulo = d.local.tipo === "central" ? "DML Central" : (_b = (_a = d.local.casa) == null ? void 0 : _a.nome) != null ? _b : d.local.nome;
    const voltarPara = (n, msg) => {
      setD(n);
      setModo("ver");
      setAviso(msg);
      window.scrollTo(0, 0);
    };
    if (modo === "contar") return /* @__PURE__ */ React.createElement(Contagem, { d, titulo, aoCancelar: () => setModo("ver"), aoSalvar: (n) => voltarPara(n, "Contagem salva. O estoque foi atualizado.") });
    if (modo !== "ver") return /* @__PURE__ */ React.createElement(Movimento, { d, tipo: modo, aoCancelar: () => setModo("ver"), aoSalvar: (n) => voltarPara(n, "Lan\xE7amento salvo.") });
    const comSaldo = d.saldos.filter((s) => s.quantidade > 0 || s.minimo !== null && s.ativo);
    return /* @__PURE__ */ React.createElement("main", { className: "pagina" }, /* @__PURE__ */ React.createElement(Topo, { titulo, voltar: "/limpeza/estoque" }), /* @__PURE__ */ React.createElement("p", { className: "contexto" }, d.local.tipo === "central" ? "Galp\xE3o / dep\xF3sito central" : `DML Local \xB7 ${(_c = d.local.casa) == null ? void 0 : _c.grupo}`, " \xB7 ", d.local.ultima_contagem ? `\xFAltima contagem ${dataCurta(d.local.ultima_contagem)}` : "ainda n\xE3o contado"), aviso && /* @__PURE__ */ React.createElement(Aviso, { tipo: "ok" }, aviso), d.acoes.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "botoes-acao" }, d.acoes.includes("contar") && /* @__PURE__ */ React.createElement("button", { className: "botao botao-cheio", onClick: () => {
      setAviso("");
      setModo("contar");
    } }, /* @__PURE__ */ React.createElement(Icone, { nome: "certo" }), "Fazer contagem"), d.acoes.includes("entrada") && /* @__PURE__ */ React.createElement("button", { className: "botao", onClick: () => {
      setAviso("");
      setModo("entrada");
    } }, /* @__PURE__ */ React.createElement(Icone, { nome: "mais" }), "Entrada"), d.acoes.includes("saida") && /* @__PURE__ */ React.createElement("button", { className: "botao", onClick: () => {
      setAviso("");
      setModo("saida");
    } }, /* @__PURE__ */ React.createElement(Icone, { nome: "menos" }), "Sa\xEDda"), d.acoes.includes("enviar") && /* @__PURE__ */ React.createElement("button", { className: "botao", onClick: () => {
      setAviso("");
      setModo("enviar");
    } }, /* @__PURE__ */ React.createElement(Icone, { nome: "enviar" }), "Enviar para uma casa")), /* @__PURE__ */ React.createElement("section", { className: "cartao margem-cima" }, /* @__PURE__ */ React.createElement("h2", null, "O que tem agora"), comSaldo.length === 0 && /* @__PURE__ */ React.createElement(Vazio, null, "Nenhum produto em estoque.", d.acoes.includes("contar") ? " Fa\xE7a a primeira contagem." : ""), /* @__PURE__ */ React.createElement("ul", { className: "revisao" }, comSaldo.map((s) => {
      const baixo = s.minimo !== null && s.quantidade < s.minimo;
      return /* @__PURE__ */ React.createElement("li", { key: s.produto_id, className: baixo ? "abaixo-minimo" : "" }, /* @__PURE__ */ React.createElement(FotoProduto, { url: s.mini_url, categoria: s.categoria }), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, s.nome), /* @__PURE__ */ React.createElement("small", null, s.embalagem, s.minimo !== null ? ` \xB7 m\xEDnimo ${s.minimo}` : "", s.contado_em ? ` \xB7 ${quando(s.contado_em)}` : "")), /* @__PURE__ */ React.createElement("span", { className: "qtd-final" }, /* @__PURE__ */ React.createElement("b", null, s.quantidade), /* @__PURE__ */ React.createElement("small", null, s.unidade)));
    }))), /* @__PURE__ */ React.createElement("section", { className: "cartao" }, /* @__PURE__ */ React.createElement("h2", null, "Movimenta\xE7\xF5es"), d.movimentos.length === 0 && /* @__PURE__ */ React.createElement(Vazio, null, "Nada registrado ainda."), /* @__PURE__ */ React.createElement("ul", { className: "movimentos" }, d.movimentos.map((m) => /* @__PURE__ */ React.createElement("li", { key: m.id }, /* @__PURE__ */ React.createElement("span", { className: "mov-qtd " + (m.quantidade > 0 ? "mais" : "menos") }, m.quantidade > 0 ? "+" : "", m.quantidade), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, m.produto), /* @__PURE__ */ React.createElement("small", null, m.origem_nome, m.outro_local ? ` \xB7 ${m.quantidade > 0 ? "de" : "para"} ${m.outro_local.replace("DML Local \u2014 ", "")}` : "", m.motivo && m.origem !== "distribuicao" && m.origem !== "compra" ? ` \xB7 ${m.motivo}` : ""), /* @__PURE__ */ React.createElement("small", { className: "fraco" }, m.usuario, " \xB7 ", dataCurta(m.criado_em), " \xB7 ficou ", m.saldo_apos)))))));
  }
  function Contagem({ d, titulo, aoCancelar, aoSalvar }) {
    const ativos = d.saldos.filter((s) => s.ativo || s.quantidade > 0);
    const [qtd, setQtd] = useState(() => Object.fromEntries(ativos.map((s) => [s.produto_id, s.quantidade])));
    const [obs, setObs] = useState("");
    const [erro, setErro] = useState("");
    const [enviando, setEnviando] = useState(false);
    const mudou = ativos.filter((s) => qtd[s.produto_id] !== s.quantidade).length;
    async function salvar(e) {
      e.preventDefault();
      setErro("");
      setEnviando(true);
      try {
        aoSalvar(await api("POST", `/estoque/locais/${d.local.id}/contagem`, {
          itens: ativos.map((s) => ({ produto_id: s.produto_id, contado: qtd[s.produto_id] })),
          observacao: obs
        }));
      } catch (err) {
        setErro(mensagemDe(err));
      } finally {
        setEnviando(false);
      }
    }
    return /* @__PURE__ */ React.createElement("main", { className: "pagina" }, /* @__PURE__ */ React.createElement(Topo, { titulo: `Contagem \xB7 ${titulo}` }), /* @__PURE__ */ React.createElement("button", { className: "botao-texto voltar-loja", onClick: aoCancelar }, /* @__PURE__ */ React.createElement(Icone, { nome: "voltar", tamanho: 18 }), "Voltar sem salvar"), /* @__PURE__ */ React.createElement("p", { className: "dica-passo" }, /* @__PURE__ */ React.createElement(Icone, { nome: "certo", tamanho: 16 }), "Conte o que tem no DML e acerte cada produto com + e \u2212. O que n\xE3o mexer fica como est\xE1."), erro && /* @__PURE__ */ React.createElement(Aviso, null, erro), /* @__PURE__ */ React.createElement("form", { className: "cartao", onSubmit: salvar, noValidate: true }, /* @__PURE__ */ React.createElement("ul", { className: "revisao" }, ativos.map((s) => /* @__PURE__ */ React.createElement("li", { key: s.produto_id, className: qtd[s.produto_id] !== s.quantidade ? "alterado" : "" }, /* @__PURE__ */ React.createElement(FotoProduto, { url: s.mini_url, categoria: s.categoria }), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, s.nome), /* @__PURE__ */ React.createElement("small", null, s.embalagem, " \xB7 antes: ", s.quantidade)), /* @__PURE__ */ React.createElement(
      Contador,
      {
        valor: qtd[s.produto_id],
        nome: s.nome,
        max: null,
        semLixo: true,
        aoMenos: () => setQtd({ ...qtd, [s.produto_id]: Math.max(0, qtd[s.produto_id] - 1) }),
        aoMais: () => setQtd({ ...qtd, [s.produto_id]: qtd[s.produto_id] + 1 })
      }
    )))), /* @__PURE__ */ React.createElement(AreaTexto, { rotulo: "Observa\xE7\xE3o (opcional)", nome: "obs-contagem", valor: obs, aoMudar: setObs, linhas: 2 }), /* @__PURE__ */ React.createElement("button", { className: "botao botao-cheio botao-grande", disabled: enviando }, enviando ? "Salvando\u2026" : `Salvar contagem${mudou ? ` (${mudou} ${mudou === 1 ? "mudan\xE7a" : "mudan\xE7as"})` : ""}`)));
  }
  function Movimento({ d, tipo, aoCancelar, aoSalvar }) {
    const ativos = d.saldos.filter((s) => s.ativo && (tipo === "entrada" || s.quantidade > 0));
    const [qtd, setQtd] = useState({});
    const [motivo, setMotivo] = useState("");
    const [casa, setCasa] = useState("");
    const [casas, setCasas] = useState([]);
    useEffect(() => {
      if (tipo === "enviar") api("GET", "/estoque/locais").then((r) => setCasas(r.casas)).catch(() => {
      });
    }, [tipo]);
    const [erros, setErros] = useState({});
    const [erro, setErro] = useState("");
    const [enviando, setEnviando] = useState(false);
    const titulo = { entrada: "Entrada no Central", saida: "Sa\xEDda do Central", enviar: "Enviar para uma casa" }[tipo];
    const itens = Object.entries(qtd).filter(([, q]) => q > 0);
    async function salvar(e) {
      e.preventDefault();
      setErro("");
      setErros({});
      setEnviando(true);
      try {
        aoSalvar(await api("POST", `/estoque/locais/${d.local.id}/movimentos`, {
          tipo,
          motivo,
          casa_id: casa ? Number(casa) : void 0,
          itens: itens.map(([produto_id, quantidade]) => ({ produto_id: Number(produto_id), quantidade }))
        }));
      } catch (err) {
        setErro(mensagemDe(err));
        setErros(camposDe(err));
      } finally {
        setEnviando(false);
      }
    }
    return /* @__PURE__ */ React.createElement("main", { className: "pagina" }, /* @__PURE__ */ React.createElement(Topo, { titulo }), /* @__PURE__ */ React.createElement("button", { className: "botao-texto voltar-loja", onClick: aoCancelar }, /* @__PURE__ */ React.createElement(Icone, { nome: "voltar", tamanho: 18 }), "Voltar sem salvar"), erro && /* @__PURE__ */ React.createElement(Aviso, null, erro), /* @__PURE__ */ React.createElement("form", { className: "cartao painel-form", onSubmit: salvar, noValidate: true }, tipo === "enviar" && /* @__PURE__ */ React.createElement("div", { className: "campo" + (erros.casa_id ? " campo-erro" : "") }, /* @__PURE__ */ React.createElement("label", { htmlFor: "mv-casa" }, "Para qual casa"), /* @__PURE__ */ React.createElement("select", { id: "mv-casa", value: casa, onChange: (e) => setCasa(e.target.value) }, /* @__PURE__ */ React.createElement("option", { value: "" }, "Escolha a casa\u2026"), [...new Set(casas.map((c) => {
      var _a, _b;
      return (_b = (_a = c.casa) == null ? void 0 : _a.grupo) != null ? _b : "";
    }))].map((g) => /* @__PURE__ */ React.createElement("optgroup", { key: g, label: g }, casas.filter((c) => {
      var _a;
      return ((_a = c.casa) == null ? void 0 : _a.grupo) === g;
    }).map((c) => {
      var _a, _b;
      return /* @__PURE__ */ React.createElement("option", { key: c.id, value: (_a = c.casa) == null ? void 0 : _a.id }, (_b = c.casa) == null ? void 0 : _b.nome);
    })))), erros.casa_id && /* @__PURE__ */ React.createElement("small", { className: "msg-erro" }, erros.casa_id)), /* @__PURE__ */ React.createElement(
      Campo,
      {
        rotulo: "Motivo",
        nome: "mv-motivo",
        valor: motivo,
        aoMudar: setMotivo,
        erro: erros.motivo,
        obrigatorio: true,
        dica: { entrada: "Ex.: doa\xE7\xE3o, compra avulsa.", saida: "Ex.: produto vencido, gal\xE3o furado, uso no galp\xE3o.", enviar: "Ex.: faltou para a Santa Ceia." }[tipo]
      }
    ), ativos.length === 0 && /* @__PURE__ */ React.createElement(Vazio, null, "Nenhum produto com saldo no Central."), /* @__PURE__ */ React.createElement("ul", { className: "revisao" }, ativos.map((s) => {
      var _a;
      return /* @__PURE__ */ React.createElement("li", { key: s.produto_id, className: qtd[s.produto_id] ? "alterado" : "" }, /* @__PURE__ */ React.createElement(FotoProduto, { url: s.mini_url, categoria: s.categoria }), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, s.nome), /* @__PURE__ */ React.createElement("small", null, s.embalagem, " \xB7 no Central: ", s.quantidade)), /* @__PURE__ */ React.createElement(
        Contador,
        {
          valor: (_a = qtd[s.produto_id]) != null ? _a : 0,
          nome: s.nome,
          semLixo: true,
          max: tipo === "entrada" ? null : s.quantidade,
          aoMenos: () => {
            var _a2;
            return setQtd({ ...qtd, [s.produto_id]: Math.max(0, ((_a2 = qtd[s.produto_id]) != null ? _a2 : 0) - 1) });
          },
          aoMais: () => {
            var _a2;
            return setQtd({ ...qtd, [s.produto_id]: ((_a2 = qtd[s.produto_id]) != null ? _a2 : 0) + 1 });
          }
        }
      ));
    })), erros.quantidade && /* @__PURE__ */ React.createElement(Aviso, null, erros.quantidade), /* @__PURE__ */ React.createElement("button", { className: "botao botao-cheio botao-grande", disabled: enviando || itens.length === 0 || motivo.trim().length < 3 }, enviando ? "Salvando\u2026" : `Salvar ${itens.length ? `(${itens.length} ${itens.length === 1 ? "produto" : "produtos"})` : ""}`)));
  }

  // entrada.tsx
  function Rotas({ usuario }) {
    const rota = useRota();
    const [caminho] = rota.split("?");
    const partes = caminho.split("/");
    const id = Number(partes[3]);
    const k = rota;
    if (partes[2] === "loja" && id) return /* @__PURE__ */ React.createElement(LojaLimpeza, { key: k, casaId: id });
    if (partes[2] === "pedidos" && id) return /* @__PURE__ */ React.createElement(ConferirPedido, { key: k, id });
    if (partes[2] === "pedidos") return /* @__PURE__ */ React.createElement(PedidosLimpeza, null);
    if (partes[2] === "consolidado" && id) return /* @__PURE__ */ React.createElement(ConsolidadoLimpeza, { key: k, id, aba: partes[4] });
    if (partes[2] === "catalogo" && usuario.permissoes.includes("cns.gerir")) return /* @__PURE__ */ React.createElement(CatalogoLimpeza, null);
    if (partes[2] === "ciclos") return /* @__PURE__ */ React.createElement(CiclosLimpeza, null);
    if (partes[2] === "estoque" && id) return /* @__PURE__ */ React.createElement(EstoqueDetalhe, { key: k, id });
    if (partes[2] === "estoque") return /* @__PURE__ */ React.createElement(ListaEstoques, null);
    return /* @__PURE__ */ React.createElement(PainelLimpeza, { key: k, usuario });
  }
  function Limpeza() {
    const [usuario, setUsuario] = useState(null);
    const [erro, setErro] = useState("");
    useEffect(() => {
      K.api("cns.eu").then(setUsuario, (e) => setErro(e.message));
    }, []);
    return /* @__PURE__ */ React.createElement("div", { className: "ccb1" }, erro ? /* @__PURE__ */ React.createElement("main", { className: "pagina" }, /* @__PURE__ */ React.createElement(Aviso, null, erro)) : !usuario ? /* @__PURE__ */ React.createElement("main", { className: "pagina" }, /* @__PURE__ */ React.createElement(Carregando, null)) : /* @__PURE__ */ React.createElement(Rotas, { usuario }));
  }
  async function pendentes() {
    try {
      return (await api("GET", "/cns/resumo")).para_mim || 0;
    } catch {
      return 0;
    }
  }
  K.modulos.limpeza = {
    titulo: "CNS Limpeza",
    icone: "limpeza",
    grupo: "CNS Limpeza",
    perfis: ["admin", "orientadora", "coord_cns", "compras", "cliente"],
    Tela: Limpeza,
    pendentes
  };
})();
