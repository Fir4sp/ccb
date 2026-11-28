"""CCB v2 — isola o estilo.css da v1 dentro de .ccb1 (a área do CNS Limpeza), para não mexer no resto do sistema.
uso: python3 -I prefixar_css.py estilo.css saida.css"""
import re, sys

PREF = '.ccb1'

def prefixar_seletor(sel):
    sel = sel.strip()
    if not sel: return sel
    # :root / html / body viram a própria área .ccb1
    m = re.match(r'^(:root|html|body)\b(.*)$', sel)
    if m: return PREF + m.group(2)
    return PREF + ' ' + sel

def processar(css):
    out, i, n = [], 0, len(css)
    while i < n:
        j = css.find('{', i)
        if j < 0: out.append(css[i:]); break
        cab = css[i:j]
        # acha o fim do bloco (chaves balanceadas)
        k, prof = j + 1, 1
        while k < n and prof:
            if css[k] == '{': prof += 1
            elif css[k] == '}': prof -= 1
            k += 1
        corpo = css[j + 1:k - 1]
        c = cab.strip()
        # comentários antes do seletor ficam como estão
        coment = ''
        while c.startswith('/*'):
            f = c.find('*/') + 2
            coment += c[:f] + '\n'; c = c[f:].strip()
        if c.startswith('@media') or c.startswith('@supports'):
            out.append(coment + c + ' {' + processar(corpo) + '}\n')
        elif c.startswith('@'):
            out.append(coment + c + ' {' + corpo + '}\n')      # @font-face, @keyframes, @page: sem prefixo
        else:
            sels = [prefixar_seletor(s) for s in c.split(',')]
            out.append(coment + ', '.join(sels) + ' {' + corpo + '}\n')
        i = k
    return ''.join(out)

css = open(sys.argv[1], encoding='utf-8').read()
css = css.replace("url('/fontes/", "url('fontes/")
open(sys.argv[2], 'w', encoding='utf-8').write('/* Sistema CCB v2 — app/limpeza.css: GERADO de fontes/cns/estilo.css (telas do CNS Limpeza da v1), tudo dentro de .ccb1 */\n' + processar(css))
