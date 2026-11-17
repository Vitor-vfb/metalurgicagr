-- =============================================================================
-- METALÚRGICA GR - ETAPA 5: KANBAN, MATRIZ GUT, 5W2H E SINCRONIZAÇÃO AUTOMÁTICA
-- Execute este script no SQL Editor do Supabase
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. TRIGGER DE SINCRONIZAÇÃO AUTOMÁTICA: acoes_kanban -> submissoes & usuarios
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.sync_acao_kanban_status()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Quando a ação é CONCLUÍDA, marca todos os relatos vinculados como 'solucionado'
  -- e credita pontos de inovação para autores identificados (na transição para 'concluido')
  IF NEW.status = 'concluido' AND (OLD.status IS DISTINCT FROM 'concluido') THEN
    UPDATE public.submissoes
    SET status = 'solucionado',
        updated_at = NOW()
    WHERE acao_id = NEW.id;

    UPDATE public.usuarios u
    SET pontos_inovacao = COALESCE(u.pontos_inovacao, 0) + (
      CASE WHEN s.tipo = 'ideia' THEN 10 ELSE 5 END
    ),
    updated_at = NOW()
    FROM public.submissoes s
    WHERE s.acao_id = NEW.id
      AND s.anonimo = false
      AND s.autor_id IS NOT NULL
      AND u.id = s.autor_id;

  -- Quando a ação é RECUSADA, marca todos os relatos vinculados como 'recusado'
  ELSIF NEW.status = 'recusado' AND (OLD.status IS DISTINCT FROM 'recusado') THEN
    UPDATE public.submissoes
    SET status = 'recusado',
        justificativa_recusa = COALESCE(NEW.justificativa_recusa, justificativa_recusa),
        updated_at = NOW()
    WHERE acao_id = NEW.id;

  -- Quando a ação volta para etapas ativas, garante que relatos vinculados fiquem 'em_andamento'
  ELSIF NEW.status IN ('em_analise', 'aprovado', 'em_execucao', 'em_verificacao') THEN
    UPDATE public.submissoes
    SET status = 'em_andamento',
        updated_at = NOW()
    WHERE acao_id = NEW.id
      AND status <> 'em_andamento';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_acao_kanban_status ON public.acoes_kanban;

CREATE TRIGGER trg_sync_acao_kanban_status
  AFTER UPDATE OF status ON public.acoes_kanban
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_acao_kanban_status();
