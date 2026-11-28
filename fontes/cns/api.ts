// CCB v2 — no lugar do api.ts da v1: o mesmo api(metodo, caminho, corpo), mas passando pela porta cns.rest do sistema novo
// (mesmo login do sistema). Os tipos continuam os da v1 (api_v1_tipos.ts).
export type * from './api_v1_tipos'

declare const K: { api: (acao: string, dados?: unknown) => Promise<unknown> }

export class ErroApi extends Error {
  status: number
  campos: Record<string, string>
  constructor(status: number, mensagem: string, campos: Record<string, string> = {}) {
    super(mensagem)
    this.status = status
    this.campos = campos
  }
}

export async function api<T = unknown>(metodo: string, caminho: string, corpo?: unknown): Promise<T> {
  try {
    return (await K.api('cns.rest', { metodo, caminho, corpo: corpo ?? null })) as T
  } catch (e) {
    const x = e as { message?: string; http?: number; campos?: Record<string, string> }
    throw new ErroApi(x.http ?? 0, x.message || 'Algo deu errado. Tente novamente.', x.campos ?? {})
  }
}
