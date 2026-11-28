#!/bin/bash
# CCB v2 — monta app/limpeza.js e app/limpeza.css a partir das telas do CNS Limpeza da v1 (fontes/cns).
set -e
cd "$(dirname "$0")"
npx -y esbuild@0.24.0 entrada.tsx --bundle --format=iife --target=es2019 --jsx=transform \
  --jsx-factory=React.createElement --jsx-fragment=React.Fragment \
  --alias:react=./react-shim.js --alias:react-dom/client=./react-dom-shim.js --legal-comments=none \
  --banner:js="/* Sistema CCB v2 — app/limpeza.js: GERADO de fontes/cns (telas do CNS Limpeza da v1). Não editar à mão: rode fontes/cns/montar.sh */" \
  --outfile=../../app/limpeza.js
python3 -I prefixar_css.py estilo.css ../../app/limpeza.css
python3 -I isolar_css_v2.py ../../app/estilo.css estilo.css
cat >> ../../app/limpeza.css <<'CSS'

/* impressão (separação, consolidado): só a tela do CNS, sem o menu e o topo do sistema; páginas quebram normalmente */
@media print {
  .app.tela-limpeza > .menu, .app.tela-limpeza > .barra-baixo, .app.tela-limpeza > .principal > .topo:not(.ccb1 *) { display: none !important; }
  .app.tela-limpeza, .app.tela-limpeza > .principal, .app.tela-limpeza .conteudo:not(.ccb1 *) { display: block !important; padding: 0 !important; margin: 0 !important; background: #fff !important; }
  html, body, body > div, .app.tela-limpeza, .app.tela-limpeza > .principal, .app.tela-limpeza .conteudo:not(.ccb1 *), .app.tela-limpeza .ccb1 { height: auto !important; min-height: 0 !important; max-height: none !important; overflow: visible !important; }
}
CSS
