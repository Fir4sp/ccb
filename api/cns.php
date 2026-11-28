<?php
/* =====================================================================
   Sistema CCB v2 — api/cns.php  ·  CNS Limpeza (pedidos, ciclos, consolidação, compras, entrega, estoque)
   As regras são as do CCB v1, sem mudança (nucleo/ccb1). Esta porta só leva o pedido do app até elas:
     cns.rest {metodo, caminho, query?, corpo?}  — o mesmo endereço que o app da v1 chamava (ex.: GET /cns/resumo)
     cns.eu                                       — o usuário no formato que as telas da v1 esperam
   ===================================================================== */
if (!defined('KSAAS')) { http_response_code(403); exit; }

require_once dirname(__DIR__) . '/nucleo/ccb1/ponte.php';

function cns_erro(\Ccb\HttpErro $e) {
    $x = new ErroApi($e->getMessage(), $e->status, $e->status === 403 ? 'SEM_PERMISSAO' : ($e->status === 422 ? 'CAMPOS' : 'CNS'));
    $x->campos = $e->campos;
    throw $x;
}

return [

    'rest' => function ($d) {
        eu();
        $metodo = strtoupper((string) ($d['metodo'] ?? 'GET'));
        if (!in_array($metodo, ['GET', 'POST', 'PUT', 'DELETE'], true)) erro('Método inválido.');
        $caminho = (string) ($d['caminho'] ?? '');
        if (!preg_match('#^/(cns|estoque)/[a-z0-9/_-]*$#i', parse_url($caminho, PHP_URL_PATH) ?: '')) erro('Endereço inválido.');
        $query = [];
        parse_str((string) (parse_url($caminho, PHP_URL_QUERY) ?? ''), $query);
        $corpo = is_array($d['corpo'] ?? null) ? $d['corpo'] : [];
        try {
            \Ccb\cns_sincronizar_dmls((int) tenant());
            return \Ccb\cns_despachar($metodo, $caminho, $query, $corpo);
        } catch (\Ccb\HttpErro $e) { cns_erro($e); }
    },

    /* usuário no formato da v1: perfis da v1, permissões do CNS, grupos e casas */
    'eu' => function ($d) {
        $u = eu();
        $ctx = \Ccb\Acesso::contexto();
        $casas = [];
        if ($ctx['perfis']) {
            $ids = \Ccb\Acesso::casasVisiveis();
            if ($ids) $casas = array_map(function ($c) { return ['id' => (int) $c['id'], 'codigo' => $c['codigo'] ?? '', 'nome' => $c['nome'], 'grupo' => $c['grupo'] ?? '']; },
                linhas("SELECT c.id, c.codigo, c.nome, g.nome AS grupo FROM casas_oracao c LEFT JOIN grupos g ON g.id = c.grupo_id
                         WHERE c.tenant_id = ? AND c.id IN (" . implode(',', array_map('intval', $ids)) . ") ORDER BY g.nome, c.nome", [tenant()]));
        }
        return ['id' => (int) $u['id'], 'nome' => $u['nome'], 'email' => $u['email'], 'tenant' => ['id' => (int) $u['tenant_id'], 'nome' => ''],
                'trocar_senha' => false, 'perfis' => $ctx['perfis'], 'permissoes' => $ctx['permissoes'], 'grupos' => $ctx['grupos'],
                'casas' => $casas, 'funcoes_casa' => []];
    },
];
