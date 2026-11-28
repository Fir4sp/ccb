"""CCB v2 — os estilos do sistema novo (app/estilo.css, do SGClim) que usam os MESMOS nomes de classe das telas do
CNS Limpeza da v1 deixam de valer dentro de .ccb1: cada classe em comum ganha :not(.ccb1 *).
Rode de novo sempre que app/estilo.css for atualizado (o script não repete o que já fez).
uso: python3 -I isolar_css_v2.py ../../app/estilo.css estilo.css"""
import re, sys

def classes(css):
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    css = re.sub(r'\{[^{}]*\}', '{}', css)
    return set(re.findall(r'\.([a-zA-Z][\w-]*)', css))

alvo, v1 = sys.argv[1], sys.argv[2]
css2 = open(alvo, encoding='utf-8').read()
comuns = sorted(classes(css2) & classes(open(v1, encoding='utf-8').read()), key=len, reverse=True)
padrao = re.compile(r'\.(' + '|'.join(map(re.escape, comuns)) + r')(?![\w-])(?!:not\(\.ccb1 \*\))')

def processar(css):
    out, i, n = [], 0, len(css)
    while i < n:
        j = css.find('{', i)
        if j < 0: out.append(css[i:]); break
        cab = css[i:j]
        k, prof = j + 1, 1
        while k < n and prof:
            if css[k] == '{': prof += 1
            elif css[k] == '}': prof -= 1
            k += 1
        corpo = css[j + 1:k - 1]
        c = cab.lstrip()
        sem_coment = re.sub(r'/\*.*?\*/', '', c, flags=re.S).strip()
        if sem_coment.startswith('@media') or sem_coment.startswith('@supports'):
            out.append(cab + '{' + processar(corpo) + '}')
        elif sem_coment.startswith('@'):
            out.append(cab + '{' + corpo + '}')
        else:
            out.append(padrao.sub(lambda m: m.group(0) + ':not(.ccb1 *)', cab) + '{' + corpo + '}')
        i = k
    return ''.join(out)

novo = processar(css2)
open(alvo, 'w', encoding='utf-8').write(novo)
print(len(comuns), 'classes em comum isoladas:', ' '.join(sorted(comuns)))
