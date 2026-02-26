-- ============================================================================
-- ONEE 2026 - Seed de Usuarios de Teste
-- ============================================================================

-- Senha padrao para todos os usuarios de teste: "teste123"
-- Hash bcrypt gerado com cost factor 10

INSERT INTO auth.users (id, email, password_hash, full_name, cpf, role, status, email_verified)
VALUES
  -- Super Admin
  (
    'a0000000-0000-0000-0000-000000000001',
    'admin@onee.gov.br',
    '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6',
    'Administrador do Sistema',
    '00000000001',
    'super_admin',
    'active',
    true
  ),

  -- Admin
  (
    'a0000000-0000-0000-0000-000000000002',
    'gestor@onee.gov.br',
    '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6',
    'Gestor MEC',
    '00000000002',
    'admin',
    'active',
    true
  ),

  -- Coordinator
  (
    'a0000000-0000-0000-0000-000000000003',
    'coordenador@onee.gov.br',
    '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6',
    'Coordenador Estadual SP',
    '00000000003',
    'coordinator',
    'active',
    true
  ),

  -- Distributor Admin
  (
    'a0000000-0000-0000-0000-000000000004',
    'distribuidora@onee.gov.br',
    '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6',
    'Gestor Distribuidora CPFL',
    '00000000004',
    'distributor_admin',
    'active',
    true
  ),

  -- Articulator
  (
    'a0000000-0000-0000-0000-000000000005',
    'articulador@onee.gov.br',
    '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6',
    'Articulador Regional',
    '00000000005',
    'articulator',
    'active',
    true
  ),

  -- Teacher
  (
    'a0000000-0000-0000-0000-000000000006',
    'professor@onee.gov.br',
    '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6',
    'Maria Silva - Professora',
    '00000000006',
    'teacher',
    'active',
    true
  ),

  -- Student
  (
    'a0000000-0000-0000-0000-000000000007',
    'aluno@onee.gov.br',
    '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6',
    'Joao Santos - Aluno',
    '00000000007',
    'student',
    'active',
    true
  )
ON CONFLICT (email) DO NOTHING;
