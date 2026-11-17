-- =============================================================================
-- METALÚRGICA GR - ETAPA 2: AUTENTICAÇÃO, TRIGGER DE PERFIL E RLS (RBAC)
-- Execute este script no SQL Editor do Supabase após o schema.sql
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. FUNÇÃO E TRIGGER AUTOMÁTICA DE CRIAÇÃO DE PERFIL (auth.users -> usuarios)
-- -----------------------------------------------------------------------------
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

  IF v_role NOT IN ('colaborador', 'gestor', 'diretoria') THEN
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

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_auth_user();

-- Sincroniza eventuais usuários já existentes no auth.users que ainda não estejam em public.usuarios
INSERT INTO public.usuarios (id, nome, email, role)
SELECT
  au.id,
  COALESCE(
    NULLIF(TRIM(au.raw_user_meta_data->>'nome'), ''),
    NULLIF(TRIM(au.raw_user_meta_data->>'full_name'), ''),
    SPLIT_PART(au.email, '@', 1)
  ),
  au.email,
  'colaborador'
FROM auth.users au
ON CONFLICT (id) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 2. FUNÇÕES AUXILIARES PARA RLS (SECURITY DEFINER - EVITA RECURSÃO)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.usuarios WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.get_my_area_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT area_id FROM public.usuarios WHERE id = auth.uid();
$$;

-- -----------------------------------------------------------------------------
-- 3. HABILITAR ROW LEVEL SECURITY (RLS) EM TODAS AS TABELAS
-- -----------------------------------------------------------------------------
ALTER TABLE public.areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.configuracao_formulario ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.acoes_kanban ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.etapas_fluxo_os ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 4. POLÍTICAS RLS: areas
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "areas_select_authenticated" ON public.areas;
CREATE POLICY "areas_select_authenticated"
  ON public.areas
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "areas_all_diretoria" ON public.areas;
CREATE POLICY "areas_all_diretoria"
  ON public.areas
  FOR ALL
  TO authenticated
  USING (public.get_my_role() = 'diretoria')
  WITH CHECK (public.get_my_role() = 'diretoria');

-- -----------------------------------------------------------------------------
-- 5. POLÍTICAS RLS: usuarios
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "usuarios_select_authenticated" ON public.usuarios;
CREATE POLICY "usuarios_select_authenticated"
  ON public.usuarios
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "usuarios_update_self" ON public.usuarios;
CREATE POLICY "usuarios_update_self"
  ON public.usuarios
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "usuarios_all_diretoria" ON public.usuarios;
CREATE POLICY "usuarios_all_diretoria"
  ON public.usuarios
  FOR ALL
  TO authenticated
  USING (public.get_my_role() = 'diretoria')
  WITH CHECK (public.get_my_role() = 'diretoria');

-- -----------------------------------------------------------------------------
-- 6. POLÍTICAS RLS: configuracao_formulario
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "config_form_select_authenticated" ON public.configuracao_formulario;
CREATE POLICY "config_form_select_authenticated"
  ON public.configuracao_formulario
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "config_form_all_diretoria" ON public.configuracao_formulario;
CREATE POLICY "config_form_all_diretoria"
  ON public.configuracao_formulario
  FOR ALL
  TO authenticated
  USING (public.get_my_role() = 'diretoria')
  WITH CHECK (public.get_my_role() = 'diretoria');

-- -----------------------------------------------------------------------------
-- 7. POLÍTICAS RLS: acoes_kanban
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "acoes_kanban_select_roles" ON public.acoes_kanban;
CREATE POLICY "acoes_kanban_select_roles"
  ON public.acoes_kanban
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "acoes_kanban_write_gestor_diretoria" ON public.acoes_kanban;
CREATE POLICY "acoes_kanban_write_gestor_diretoria"
  ON public.acoes_kanban
  FOR ALL
  TO authenticated
  USING (public.get_my_role() IN ('gestor', 'diretoria'))
  WITH CHECK (public.get_my_role() IN ('gestor', 'diretoria'));

-- -----------------------------------------------------------------------------
-- 8. POLÍTICAS RLS: submissoes
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "submissoes_insert_authenticated" ON public.submissoes;
CREATE POLICY "submissoes_insert_authenticated"
  ON public.submissoes
  FOR INSERT
  TO authenticated
  WITH CHECK (autor_id = auth.uid() OR anonimo = true);

DROP POLICY IF EXISTS "submissoes_select_roles" ON public.submissoes;
CREATE POLICY "submissoes_select_roles"
  ON public.submissoes
  FOR SELECT
  TO authenticated
  USING (
    autor_id = auth.uid()
    OR public.get_my_role() = 'diretoria'
    OR (public.get_my_role() = 'gestor' AND (area_destino_id = public.get_my_area_id() OR area_destino_id IS NULL))
  );

DROP POLICY IF EXISTS "submissoes_update_gestor_diretoria" ON public.submissoes;
CREATE POLICY "submissoes_update_gestor_diretoria"
  ON public.submissoes
  FOR UPDATE
  TO authenticated
  USING (public.get_my_role() IN ('gestor', 'diretoria'))
  WITH CHECK (public.get_my_role() IN ('gestor', 'diretoria'));

-- -----------------------------------------------------------------------------
-- 9. POLÍTICAS RLS: etapas_fluxo_os
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "etapas_os_select_authenticated" ON public.etapas_fluxo_os;
CREATE POLICY "etapas_os_select_authenticated"
  ON public.etapas_fluxo_os
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "etapas_os_write_gestor_diretoria" ON public.etapas_fluxo_os;
CREATE POLICY "etapas_os_write_gestor_diretoria"
  ON public.etapas_fluxo_os
  FOR ALL
  TO authenticated
  USING (public.get_my_role() IN ('gestor', 'diretoria'))
  WITH CHECK (public.get_my_role() IN ('gestor', 'diretoria'));
