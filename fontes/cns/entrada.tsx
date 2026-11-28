// CCB v2 — CNS Limpeza: as telas do Sistema CCB v1 (Limpeza.tsx, Estoque.tsx, ui.tsx — sem mudança), dentro do sistema novo.
import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { api } from './api'
import type { Usuario } from './api_v1_tipos'
import { Carregando, Aviso, useRota } from './ui'
import { CatalogoLimpeza, CiclosLimpeza, ConferirPedido, ConsolidadoLimpeza, LojaLimpeza, PainelLimpeza, PedidosLimpeza } from './telas/Limpeza'
import { EstoqueDetalhe, ListaEstoques } from './telas/Estoque'

declare const K: { api: (acao: string, dados?: unknown) => Promise<unknown>; modulos: Record<string, unknown>; h: unknown }

function Rotas({ usuario }: { usuario: Usuario }) {
  const rota = useRota()
  const [caminho] = rota.split('?')
  const partes = caminho.split('/')            // ['', 'limpeza', 'pedidos', '12', …]
  const id = Number(partes[3])
  const k = rota
  if (partes[2] === 'loja' && id) return <LojaLimpeza key={k} casaId={id} />
  if (partes[2] === 'pedidos' && id) return <ConferirPedido key={k} id={id} />
  if (partes[2] === 'pedidos') return <PedidosLimpeza />
  if (partes[2] === 'consolidado' && id) return <ConsolidadoLimpeza key={k} id={id} aba={partes[4]} />
  if (partes[2] === 'catalogo' && usuario.permissoes.includes('cns.gerir')) return <CatalogoLimpeza />
  if (partes[2] === 'ciclos') return <CiclosLimpeza />
  if (partes[2] === 'estoque' && id) return <EstoqueDetalhe key={k} id={id} />
  if (partes[2] === 'estoque') return <ListaEstoques />
  return <PainelLimpeza key={k} usuario={usuario} />
}

function Limpeza() {
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [erro, setErro] = useState('')
  useEffect(() => { (K.api('cns.eu') as Promise<Usuario>).then(setUsuario, (e: Error) => setErro(e.message)) }, [])
  return (
    <div className="ccb1">
      {erro ? <main className="pagina"><Aviso>{erro}</Aviso></main> : !usuario ? <main className="pagina"><Carregando /></main> : <Rotas usuario={usuario} />}
    </div>
  )
}

/* aviso no menu: quantos pedidos esperam a pessoa (igual ao contador da v1) */
export async function pendentes(): Promise<number> {
  try { return ((await api<{ para_mim: number }>('GET', '/cns/resumo')).para_mim) || 0 } catch { return 0 }
}

K.modulos.limpeza = {
  titulo: 'CNS Limpeza', icone: 'limpeza', grupo: 'CNS Limpeza',
  perfis: ['admin', 'orientadora', 'coord_cns', 'compras', 'cliente'],
  Tela: Limpeza, pendentes,
}
void createRoot
