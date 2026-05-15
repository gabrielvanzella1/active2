<?php

namespace Models;

class User extends Database {
    private $table = 'funcionarios';

    public function getUserByMatricula($matricula) {
        $sql = "SELECT * FROM {$this->table} WHERE matricula = ? AND status = 'ATIVO'";
        $stmt = $this->prepare($sql);
        $stmt->execute([$matricula]);
        return $stmt->fetch(\PDO::FETCH_ASSOC);
    }

    public function getHistoricoRecente($funcionario_id, $limit = 10) {
        $sql = "SELECT 
                    ru.id, 
                    ru.tipo_acao, 
                    ru.data_acao,
                    e.codigo as equipamento_codigo,
                    e.nome as equipamento_nome,
                    f.matricula,
                    f.nome
                FROM rastreamento_uso ru
                LEFT JOIN equipamentos e ON ru.equipamento_id = e.id
                LEFT JOIN usuarios_sistema us ON ru.usuario_id = us.id
                LEFT JOIN funcionarios f ON us.funcionario_id = f.id
                WHERE us.funcionario_id = ?
                ORDER BY ru.data_acao DESC
                LIMIT ?";
        
        $stmt = $this->prepare($sql);
        $stmt->execute([$funcionario_id, $limit]);
        return $stmt->fetchAll(\PDO::FETCH_ASSOC);
    }

    public function registrarAcao($funcionario_id, $tipo_acao, $equipamento_id = null) {
        // Primeiro, pega o usuario_id baseado no funcionario_id
        $sql_usuario = "SELECT id FROM usuarios_sistema WHERE funcionario_id = ? LIMIT 1";
        $stmt_usuario = $this->prepare($sql_usuario);
        $stmt_usuario->execute([$funcionario_id]);
        $usuario = $stmt_usuario->fetch(\PDO::FETCH_ASSOC);
        
        if (!$usuario) {
            return false;
        }
        
        $usuario_id = $usuario['id'];
        
        // Registra a ação
        $sql = "INSERT INTO rastreamento_uso (equipamento_id, usuario_id, tipo_acao, data_acao) 
                VALUES (?, ?, ?, NOW())";
        $stmt = $this->prepare($sql);
        return $stmt->execute([$equipamento_id, $usuario_id, $tipo_acao]);
    }
}
