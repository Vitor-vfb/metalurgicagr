-- =============================================================================
-- METALÚRGICA GR - ETAPA 3: PERMISSÃO ADMIN, SUBMISSÃO PÚBLICA E FORMULÁRIOS
-- Execute este script no SQL Editor do Supabase
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. ATUALIZAR CONSTRAINT DE ROLE EM public.usuarios PARA INCLUIR 'admin'
-- -----------------------------------------------------------------------------
ALTER TABLE public.usuarios
  DROP CONSTRAINT IF EXISTS usuarios_role_check;

ALTER TABLE public.usuarios
  ADD CONSTRAINT usuarios_role_check
  CHECK (role IN ('colaborador', 'gestor', 'diretoria', 'admin'));

-- Atualiza a função de trigger de novos usuários para reconhecer 'admin'
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_nome TEXT;
  v_role TEXT;
BEGIN
  v_nome := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data->>'nome'), ''),
    NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name'), ''),
    NULLIF(TRIM(NEW.raw_user_meta_data->>'name'), ''),
    SPLIT_PART(NEW.email, '@', 1)
  );

  v_role := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data->>'role'), ''),
    'colaborador'
  );

  IF v_role NOT IN ('colaborador', 'gestor', 'diretoria', 'admin') THEN
    v_role := 'colaborador';
  END IF;

  INSERT INTO public.usuarios (id, nome, email, role)
  VALUES (NEW.id, v_nome, NEW.email, v_role)
  ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        updated_at = NOW();

  RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- 2. ADICIONAR COLUNA nome_identificado EM public.submissoes
-- -----------------------------------------------------------------------------
ALTER TABLE public.submissoes
  ADD COLUMN IF NOT EXISTS nome_identificado TEXT NULL;

-- -----------------------------------------------------------------------------
-- 3. ATUALIZAR POLÍTICAS RLS PARA ACESSO PÚBLICO (/enviar e /consultar) E ADMIN
-- -----------------------------------------------------------------------------

-- 3.1. Áreas: Leitura pública (anon + authenticated) e escrita para Diretoria/Admin
DROP POLICY IF EXISTS "areas_select_authenticated" ON public.areas;
DROP POLICY IF EXISTS "areas_select_public" ON public.areas;
CREATE POLICY "areas_select_public"
  ON public.areas
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "areas_all_diretoria" ON public.areas;
CREATE POLICY "areas_all_diretoria"
  ON public.areas
  FOR ALL
  TO authenticated
  USING (public.get_my_role() IN ('diretoria', 'admin'))
  WITH CHECK (public.get_my_role() IN ('diretoria', 'admin'));

-- 3.2. Configuração de Formulário: Leitura pública e escrita para Diretoria/Admin
DROP POLICY IF EXISTS "config_form_select_authenticated" ON public.configuracao_formulario;
DROP POLICY IF EXISTS "config_form_select_public" ON public.configuracao_formulario;
CREATE POLICY "config_form_select_public"
  ON public.configuracao_formulario
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "config_form_all_diretoria" ON public.configuracao_formulario;
CREATE POLICY "config_form_all_diretoria"
  ON public.configuracao_formulario
  FOR ALL
  TO authenticated
  USING (public.get_my_role() IN ('diretoria', 'admin'))
  WITH CHECK (public.get_my_role() IN ('diretoria', 'admin'));

-- 3.3. Submissões: INSERT público (anon + authenticated) e SELECT público para retorno/consulta de protocolo
DROP POLICY IF EXISTS "submissoes_insert_authenticated" ON public.submissoes;
DROP POLICY IF EXISTS "submissoes_insert_public" ON public.submissoes;
CREATE POLICY "submissoes_insert_public"
  ON public.submissoes
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "submissoes_select_roles" ON public.submissoes;
DROP POLICY IF EXISTS "submissoes_select_public" ON public.submissoes;
CREATE POLICY "submissoes_select_public"
  ON public.submissoes
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "submissoes_update_gestor_diretoria" ON public.submissoes;
CREATE POLICY "submissoes_update_gestor_diretoria"
  ON public.submissoes
  FOR UPDATE
  TO authenticated
  USING (public.get_my_role() IN ('gestor', 'diretoria', 'admin'))
  WITH CHECK (public.get_my_role() IN ('gestor', 'diretoria', 'admin'));

-- 3.4. Usuários: Leitura autenticada, edição completa por 'admin' e edição de área por 'diretoria'
DROP POLICY IF EXISTS "usuarios_all_diretoria" ON public.usuarios;
DROP POLICY IF EXISTS "usuarios_all_admin_diretoria" ON public.usuarios;
CREATE POLICY "usuarios_all_admin_diretoria"
  ON public.usuarios
  FOR ALL
  TO authenticated
  USING (public.get_my_role() IN ('diretoria', 'admin'))
  WITH CHECK (public.get_my_role() IN ('diretoria', 'admin'));

-- 3.5. Kanban e Etapas de OS: Incluir 'admin' junto com 'gestor' e 'diretoria'
DROP POLICY IF EXISTS "acoes_kanban_write_gestor_diretoria" ON public.acoes_kanban;
CREATE POLICY "acoes_kanban_write_gestor_diretoria"
  ON public.acoes_kanban
  FOR ALL
  TO authenticated
  USING (public.get_my_role() IN ('gestor', 'diretoria', 'admin'))
  WITH CHECK (public.get_my_role() IN ('gestor', 'diretoria', 'admin'));

DROP POLICY IF EXISTS "etapas_os_write_gestor_diretoria" ON public.etapas_fluxo_os;
CREATE POLICY "etapas_os_write_gestor_diretoria"
  ON public.etapas_fluxo_os
  FOR ALL
  TO authenticated
  USING (public.get_my_role() IN ('gestor', 'diretoria', 'admin'))
  WITH CHECK (public.get_my_role() IN ('gestor', 'diretoria', 'admin'));
