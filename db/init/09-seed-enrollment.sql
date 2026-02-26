-- ============================================================================
-- ONEE 2026 - Seed de Dados de Inscricao (Enrollment)
-- Este arquivo cria dados de teste para distribuidoras, municipios, escolas,
-- professores, alunos, coordenadores e articuladores
-- ============================================================================

-- ═══════════════════════════════════════════════════════════════════════════
-- DISTRIBUIDORAS DE ENERGIA
-- ═══════════════════════════════════════════════════════════════════════════

INSERT INTO enrollment.distributors (id, name, cnpj, state_code, region, logo_url, contact_email, contact_phone, active)
VALUES
  ('d1000000-0000-0000-0001-000000000001', 'CPFL Paulista', '33.050.196/0001-88', 'SP', 'Sudeste', '/logos/cpfl.png', 'contato@cpfl.com.br', '0800 010 1010', true),
  ('d1000000-0000-0000-0001-000000000002', 'CEMIG', '06.981.180/0001-16', 'MG', 'Sudeste', '/logos/cemig.png', 'contato@cemig.com.br', '116', true),
  ('d1000000-0000-0000-0001-000000000003', 'Light', '60.444.437/0001-46', 'RJ', 'Sudeste', '/logos/light.png', 'contato@light.com.br', '0800 021 0196', true),
  ('d1000000-0000-0000-0001-000000000004', 'Enel SP', '61.695.227/0001-93', 'SP', 'Sudeste', '/logos/enel.png', 'contato@enel.com.br', '0800 721 2120', true),
  ('d1000000-0000-0000-0001-000000000005', 'Copel', '76.483.817/0001-20', 'PR', 'Sul', '/logos/copel.png', 'contato@copel.com.br', '0800 51 00 116', true),
  ('d1000000-0000-0000-0001-000000000006', 'Celesc', '08.336.783/0001-90', 'SC', 'Sul', '/logos/celesc.png', 'contato@celesc.com.br', '0800 48 0196', true),
  ('d1000000-0000-0000-0001-000000000007', 'RGE Sul', '02.016.440/0001-62', 'RS', 'Sul', '/logos/rge.png', 'contato@rge-rs.com.br', '0800 970 0900', true),
  ('d1000000-0000-0000-0001-000000000008', 'Coelba', '15.139.629/0001-94', 'BA', 'Nordeste', '/logos/coelba.png', 'contato@coelba.com.br', '116', true),
  ('d1000000-0000-0000-0001-000000000009', 'Celpe', '10.835.932/0001-08', 'PE', 'Nordeste', '/logos/celpe.png', 'contato@celpe.com.br', '116', true),
  ('d1000000-0000-0000-0001-000000000010', 'Energisa MT', '03.467.321/0001-99', 'MT', 'Centro-Oeste', '/logos/energisa.png', 'contato@energisa.com.br', '0800 647 0120', true)
ON CONFLICT DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════════════
-- MUNICIPIOS
-- ═══════════════════════════════════════════════════════════════════════════

INSERT INTO enrollment.municipalities (ibge_code, name, state_code, region)
VALUES
  -- Sao Paulo
  ('3550308', 'Sao Paulo', 'SP', 'Sudeste'),
  ('3509502', 'Campinas', 'SP', 'Sudeste'),
  ('3548708', 'Santos', 'SP', 'Sudeste'),
  ('3543402', 'Ribeirao Preto', 'SP', 'Sudeste'),
  ('3552205', 'Sorocaba', 'SP', 'Sudeste'),
  ('3547809', 'Santo Andre', 'SP', 'Sudeste'),
  ('3549805', 'Sao Bernardo do Campo', 'SP', 'Sudeste'),
  ('3534401', 'Osasco', 'SP', 'Sudeste'),
  -- Minas Gerais
  ('3106200', 'Belo Horizonte', 'MG', 'Sudeste'),
  ('3118601', 'Contagem', 'MG', 'Sudeste'),
  ('3170206', 'Uberlandia', 'MG', 'Sudeste'),
  -- Rio de Janeiro
  ('3304557', 'Rio de Janeiro', 'RJ', 'Sudeste'),
  ('3302403', 'Niteri', 'RJ', 'Sudeste'),
  -- Parana
  ('4106902', 'Curitiba', 'PR', 'Sul'),
  ('4113700', 'Londrina', 'PR', 'Sul'),
  -- Santa Catarina
  ('4205407', 'Florianopolis', 'SC', 'Sul'),
  ('4209102', 'Joinville', 'SC', 'Sul'),
  -- Rio Grande do Sul
  ('4314902', 'Porto Alegre', 'RS', 'Sul'),
  ('4303905', 'Canoas', 'RS', 'Sul')
ON CONFLICT (ibge_code) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════════════
-- ESCOLAS
-- ═══════════════════════════════════════════════════════════════════════════

INSERT INTO enrollment.schools (id, inep_code, name, city, state_code, municipality_id, distributor_id, address, neighborhood, phone, email, type, active)
VALUES
  -- Escolas SP - CPFL
  ('e1000000-0000-0000-0001-000000000001', '35123456', 'E.E. Alberto Santos Dumont', 'Sao Paulo', 'SP', (SELECT id FROM enrollment.municipalities WHERE ibge_code = '3550308'), 'd1000000-0000-0000-0001-000000000001', 'Rua das Flores, 123', 'Consolacao', '(11) 3333-4444', 'santosdumont@educacao.sp.gov.br', 'public', true),
  ('e1000000-0000-0000-0001-000000000002', '35123457', 'E.E. Dom Pedro II', 'Campinas', 'SP', (SELECT id FROM enrollment.municipalities WHERE ibge_code = '3509502'), 'd1000000-0000-0000-0001-000000000001', 'Av. Brasil, 456', 'Centro', '(19) 3333-5555', 'dompedro@educacao.sp.gov.br', 'public', true),
  ('e1000000-0000-0000-0001-000000000003', '35123458', 'E.E. Monteiro Lobato', 'Santos', 'SP', (SELECT id FROM enrollment.municipalities WHERE ibge_code = '3548708'), 'd1000000-0000-0000-0001-000000000001', 'Rua da Praia, 789', 'Gonzaga', '(13) 3333-6666', 'monteirolobato@educacao.sp.gov.br', 'public', true),
  ('e1000000-0000-0000-0001-000000000004', '35123459', 'E.E. Castro Alves', 'Ribeirao Preto', 'SP', (SELECT id FROM enrollment.municipalities WHERE ibge_code = '3543402'), 'd1000000-0000-0000-0001-000000000001', 'Rua dos Estudantes, 321', 'Jardim Sumare', '(16) 3333-7777', 'castroalves@educacao.sp.gov.br', 'public', true),
  ('e1000000-0000-0000-0001-000000000005', '35123460', 'E.E. Tiradentes', 'Sorocaba', 'SP', (SELECT id FROM enrollment.municipalities WHERE ibge_code = '3552205'), 'd1000000-0000-0000-0001-000000000001', 'Av. Bandeirantes, 654', 'Centro', '(15) 3333-8888', 'tiradentes@educacao.sp.gov.br', 'public', true),

  -- Escolas SP - Enel
  ('e1000000-0000-0000-0001-000000000006', '35123461', 'E.E. Rui Barbosa', 'Santo Andre', 'SP', (SELECT id FROM enrollment.municipalities WHERE ibge_code = '3547809'), 'd1000000-0000-0000-0001-000000000004', 'Rua Amazonas, 111', 'Vila Assuncao', '(11) 4444-1111', 'ruibarbosa@educacao.sp.gov.br', 'public', true),
  ('e1000000-0000-0000-0001-000000000007', '35123462', 'E.E. Oswaldo Cruz', 'Sao Bernardo do Campo', 'SP', (SELECT id FROM enrollment.municipalities WHERE ibge_code = '3549805'), 'd1000000-0000-0000-0001-000000000004', 'Av. Marechal Deodoro, 222', 'Centro', '(11) 4444-2222', 'oswaldocruz@educacao.sp.gov.br', 'public', true),
  ('e1000000-0000-0000-0001-000000000008', '35123463', 'E.E. Getulio Vargas', 'Osasco', 'SP', (SELECT id FROM enrollment.municipalities WHERE ibge_code = '3534401'), 'd1000000-0000-0000-0001-000000000004', 'Rua da Independencia, 333', 'Km 18', '(11) 4444-3333', 'getuliovargas@educacao.sp.gov.br', 'public', true),

  -- Escolas MG - CEMIG
  ('e1000000-0000-0000-0001-000000000009', '31234567', 'C.E. Milton Campos', 'Belo Horizonte', 'MG', (SELECT id FROM enrollment.municipalities WHERE ibge_code = '3106200'), 'd1000000-0000-0000-0001-000000000002', 'Av. Afonso Pena, 1000', 'Centro', '(31) 3333-1111', 'miltoncampos@educacao.mg.gov.br', 'public', true),
  ('e1000000-0000-0000-0001-000000000010', '31234568', 'C.E. Tancredo Neves', 'Contagem', 'MG', (SELECT id FROM enrollment.municipalities WHERE ibge_code = '3118601'), 'd1000000-0000-0000-0001-000000000002', 'Rua das Industrias, 500', 'Eldorado', '(31) 3333-2222', 'tancredoneves@educacao.mg.gov.br', 'public', true),
  ('e1000000-0000-0000-0001-000000000011', '31234569', 'E.E. Juscelino Kubitschek', 'Uberlandia', 'MG', (SELECT id FROM enrollment.municipalities WHERE ibge_code = '3170206'), 'd1000000-0000-0000-0001-000000000002', 'Av. JK, 2000', 'Santa Monica', '(34) 3333-3333', 'jk@educacao.mg.gov.br', 'public', true),

  -- Escolas RJ - Light
  ('e1000000-0000-0000-0001-000000000012', '33345678', 'C.E. Pedro Alvares Cabral', 'Rio de Janeiro', 'RJ', (SELECT id FROM enrollment.municipalities WHERE ibge_code = '3304557'), 'd1000000-0000-0000-0001-000000000003', 'Rua do Ouvidor, 100', 'Centro', '(21) 3333-1111', 'pedroalvares@educacao.rj.gov.br', 'public', true),
  ('e1000000-0000-0000-0001-000000000013', '33345679', 'C.E. Machado de Assis', 'Niteri', 'RJ', (SELECT id FROM enrollment.municipalities WHERE ibge_code = '3302403'), 'd1000000-0000-0000-0001-000000000003', 'Rua da Conceicao, 200', 'Centro', '(21) 3333-2222', 'machadodeassis@educacao.rj.gov.br', 'public', true),

  -- Escolas PR - Copel
  ('e1000000-0000-0000-0001-000000000014', '41456789', 'C.E. Paulo Leminski', 'Curitiba', 'PR', (SELECT id FROM enrollment.municipalities WHERE ibge_code = '4106902'), 'd1000000-0000-0000-0001-000000000005', 'Rua XV de Novembro, 1500', 'Centro', '(41) 3333-1111', 'pauloleminski@educacao.pr.gov.br', 'public', true),
  ('e1000000-0000-0000-0001-000000000015', '41456790', 'C.E. Cecilia Meireles', 'Londrina', 'PR', (SELECT id FROM enrollment.municipalities WHERE ibge_code = '4113700'), 'd1000000-0000-0000-0001-000000000005', 'Av. Higienopolis, 500', 'Centro', '(43) 3333-2222', 'ceciliameireles@educacao.pr.gov.br', 'public', true)
ON CONFLICT (inep_code) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════════════
-- USUARIOS ADICIONAIS (Professores e Alunos)
-- ═══════════════════════════════════════════════════════════════════════════

-- Professores adicionais
INSERT INTO auth.users (id, email, password_hash, full_name, cpf, role, status, email_verified)
VALUES
  -- Professores para E.E. Santos Dumont
  ('a1000000-0000-0000-0001-000000000001', 'carlos.silva@onee.gov.br', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Carlos Silva', '11111111001', 'teacher', 'active', true),
  ('a1000000-0000-0000-0001-000000000002', 'ana.souza@onee.gov.br', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Ana Souza', '11111111002', 'teacher', 'active', true),
  -- Professores para outras escolas
  ('a1000000-0000-0000-0001-000000000003', 'roberto.lima@onee.gov.br', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Roberto Lima', '11111111003', 'teacher', 'active', true),
  ('a1000000-0000-0000-0001-000000000004', 'maria.santos@onee.gov.br', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Maria Santos', '11111111004', 'teacher', 'active', true),
  ('a1000000-0000-0000-0001-000000000005', 'jose.oliveira@onee.gov.br', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Jose Oliveira', '11111111005', 'teacher', 'active', true),

  -- Alunos para ranking e progresso
  ('a2000000-0000-0000-0001-000000000001', 'maria.silva@aluno.onee.gov.br', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Maria Silva', '22222222001', 'student', 'active', true),
  ('a2000000-0000-0000-0001-000000000002', 'joao.santos@aluno.onee.gov.br', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Joao Santos', '22222222002', 'student', 'active', true),
  ('a2000000-0000-0000-0001-000000000003', 'ana.costa@aluno.onee.gov.br', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Ana Costa', '22222222003', 'student', 'active', true),
  ('a2000000-0000-0000-0001-000000000004', 'pedro.oliveira@aluno.onee.gov.br', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Pedro Oliveira', '22222222004', 'student', 'active', true),
  ('a2000000-0000-0000-0001-000000000005', 'julia.ferreira@aluno.onee.gov.br', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Julia Ferreira', '22222222005', 'student', 'active', true),
  ('a2000000-0000-0000-0001-000000000006', 'lucas.pereira@aluno.onee.gov.br', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Lucas Pereira', '22222222006', 'student', 'active', true),
  ('a2000000-0000-0000-0001-000000000007', 'beatriz.lima@aluno.onee.gov.br', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Beatriz Lima', '22222222007', 'student', 'active', true),
  ('a2000000-0000-0000-0001-000000000008', 'gabriel.rocha@aluno.onee.gov.br', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Gabriel Rocha', '22222222008', 'student', 'active', true),
  ('a2000000-0000-0000-0001-000000000009', 'mariana.alves@aluno.onee.gov.br', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Mariana Alves', '22222222009', 'student', 'active', true),
  ('a2000000-0000-0000-0001-000000000010', 'rafael.martins@aluno.onee.gov.br', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Rafael Martins', '22222222010', 'student', 'active', true)
ON CONFLICT (email) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════════════
-- PROFESSORES (Vinculacao com Escolas)
-- ═══════════════════════════════════════════════════════════════════════════

INSERT INTO enrollment.teachers (id, user_id, school_id, subject, registration_id, active, edition_year)
VALUES
  -- Professor principal (do seed original)
  ('c1000000-0000-0000-0001-000000000001', 'a0000000-0000-0000-0000-000000000006', 'e1000000-0000-0000-0001-000000000001', 'Ciencias', 'SP12345', true, 2026),

  -- Professores adicionais
  ('c1000000-0000-0000-0001-000000000002', 'a1000000-0000-0000-0001-000000000001', 'e1000000-0000-0000-0001-000000000001', 'Ciencias', 'SP12346', true, 2026),
  ('c1000000-0000-0000-0001-000000000003', 'a1000000-0000-0000-0001-000000000002', 'e1000000-0000-0000-0001-000000000001', 'Fisica', 'SP12347', true, 2026),
  ('c1000000-0000-0000-0001-000000000004', 'a1000000-0000-0000-0001-000000000003', 'e1000000-0000-0000-0001-000000000002', 'Ciencias', 'SP12348', true, 2026),
  ('c1000000-0000-0000-0001-000000000005', 'a1000000-0000-0000-0001-000000000004', 'e1000000-0000-0000-0001-000000000009', 'Ciencias', 'MG12345', true, 2026),
  ('c1000000-0000-0000-0001-000000000006', 'a1000000-0000-0000-0001-000000000005', 'e1000000-0000-0000-0001-000000000012', 'Fisica', 'RJ12345', true, 2026)
ON CONFLICT (user_id, school_id, edition_year) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════════════
-- ALUNOS ADICIONAIS PARA TURMAS DO PROFESSOR PRINCIPAL
-- ═══════════════════════════════════════════════════════════════════════════

-- Mais alunos para as turmas do professor principal (professor@onee.gov.br)
INSERT INTO auth.users (id, email, password_hash, full_name, cpf, role, status, email_verified)
VALUES
  -- Turma 8A - mais alunos
  ('a3000000-0000-0000-0001-000000000001', 'fernanda.costa@aluno.onee.gov.br', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Fernanda Costa', '33333333001', 'student', 'active', true),
  ('a3000000-0000-0000-0001-000000000002', 'bruno.souza@aluno.onee.gov.br', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Bruno Souza', '33333333002', 'student', 'active', true),
  ('a3000000-0000-0000-0001-000000000003', 'carolina.lima@aluno.onee.gov.br', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Carolina Lima', '33333333003', 'student', 'active', true),
  ('a3000000-0000-0000-0001-000000000004', 'thiago.pereira@aluno.onee.gov.br', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Thiago Pereira', '33333333004', 'student', 'active', true),
  ('a3000000-0000-0000-0001-000000000005', 'amanda.oliveira@aluno.onee.gov.br', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Amanda Oliveira', '33333333005', 'student', 'active', true),
  -- Turma 8B - alunos
  ('a3000000-0000-0000-0001-000000000006', 'vitor.santos@aluno.onee.gov.br', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Vitor Santos', '33333333006', 'student', 'active', true),
  ('a3000000-0000-0000-0001-000000000007', 'larissa.almeida@aluno.onee.gov.br', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Larissa Almeida', '33333333007', 'student', 'active', true),
  ('a3000000-0000-0000-0001-000000000008', 'diego.fernandes@aluno.onee.gov.br', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Diego Fernandes', '33333333008', 'student', 'active', true),
  ('a3000000-0000-0000-0001-000000000009', 'isabela.rodrigues@aluno.onee.gov.br', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Isabela Rodrigues', '33333333009', 'student', 'active', true),
  ('a3000000-0000-0000-0001-000000000010', 'guilherme.martins@aluno.onee.gov.br', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Guilherme Martins', '33333333010', 'student', 'active', true)
ON CONFLICT (email) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════════════
-- ALUNOS (Vinculacao com Escolas e Professores)
-- ═══════════════════════════════════════════════════════════════════════════

INSERT INTO enrollment.students (id, user_id, school_id, teacher_id, grade_level, class_name, edition_year, status, final_score)
VALUES
  -- Aluno principal (do seed original) - Turma 8A do professor principal
  ('d1000000-0000-0000-0001-000000000001', 'a0000000-0000-0000-0000-000000000007', 'e1000000-0000-0000-0001-000000000001', 'c1000000-0000-0000-0001-000000000001', '8EF', '8A', 2026, 'active', 450),

  -- Alunos adicionais com pontuacoes para ranking
  ('d1000000-0000-0000-0001-000000000002', 'a2000000-0000-0000-0001-000000000001', 'e1000000-0000-0000-0001-000000000001', 'c1000000-0000-0000-0001-000000000001', '8EF', '8A', 2026, 'active', 980),
  ('d1000000-0000-0000-0001-000000000003', 'a2000000-0000-0000-0001-000000000002', 'e1000000-0000-0000-0001-000000000001', 'c1000000-0000-0000-0001-000000000001', '8EF', '8A', 2026, 'active', 950),
  ('d1000000-0000-0000-0001-000000000004', 'a2000000-0000-0000-0001-000000000003', 'e1000000-0000-0000-0001-000000000009', 'c1000000-0000-0000-0001-000000000005', '8EF', '8A', 2026, 'active', 920),
  ('d1000000-0000-0000-0001-000000000005', 'a2000000-0000-0000-0001-000000000004', 'e1000000-0000-0000-0001-000000000012', 'c1000000-0000-0000-0001-000000000006', '8EF', '8A', 2026, 'active', 890),
  ('d1000000-0000-0000-0001-000000000006', 'a2000000-0000-0000-0001-000000000005', 'e1000000-0000-0000-0001-000000000014', NULL, '8EF', '8A', 2026, 'active', 870),
  ('d1000000-0000-0000-0001-000000000007', 'a2000000-0000-0000-0001-000000000006', 'e1000000-0000-0000-0001-000000000001', 'c1000000-0000-0000-0001-000000000002', '8EF', '8B', 2026, 'active', 850),
  ('d1000000-0000-0000-0001-000000000008', 'a2000000-0000-0000-0001-000000000007', 'e1000000-0000-0000-0001-000000000002', 'c1000000-0000-0000-0001-000000000004', '9EF', '9A', 2026, 'active', 830),
  ('d1000000-0000-0000-0001-000000000009', 'a2000000-0000-0000-0001-000000000008', 'e1000000-0000-0000-0001-000000000009', 'c1000000-0000-0000-0001-000000000005', '9EF', '9A', 2026, 'active', 810),
  ('d1000000-0000-0000-0001-000000000010', 'a2000000-0000-0000-0001-000000000009', 'e1000000-0000-0000-0001-000000000012', 'c1000000-0000-0000-0001-000000000006', '9EF', '9A', 2026, 'active', 790),
  ('d1000000-0000-0000-0001-000000000011', 'a2000000-0000-0000-0001-000000000010', 'e1000000-0000-0000-0001-000000000001', 'c1000000-0000-0000-0001-000000000003', '9EF', '9A', 2026, 'active', 770),

  -- Mais alunos para Turma 8A do professor principal (professor@onee.gov.br / c1000000-0000-0000-0001-000000000001)
  ('d1000000-0000-0000-0001-000000000012', 'a3000000-0000-0000-0001-000000000001', 'e1000000-0000-0000-0001-000000000001', 'c1000000-0000-0000-0001-000000000001', '8EF', '8A', 2026, 'active', 720),
  ('d1000000-0000-0000-0001-000000000013', 'a3000000-0000-0000-0001-000000000002', 'e1000000-0000-0000-0001-000000000001', 'c1000000-0000-0000-0001-000000000001', '8EF', '8A', 2026, 'active', 680),
  ('d1000000-0000-0000-0001-000000000014', 'a3000000-0000-0000-0001-000000000003', 'e1000000-0000-0000-0001-000000000001', 'c1000000-0000-0000-0001-000000000001', '8EF', '8A', 2026, 'active', 640),
  ('d1000000-0000-0000-0001-000000000015', 'a3000000-0000-0000-0001-000000000004', 'e1000000-0000-0000-0001-000000000001', 'c1000000-0000-0000-0001-000000000001', '8EF', '8A', 2026, 'active', 590),
  ('d1000000-0000-0000-0001-000000000016', 'a3000000-0000-0000-0001-000000000005', 'e1000000-0000-0000-0001-000000000001', 'c1000000-0000-0000-0001-000000000001', '8EF', '8A', 2026, 'active', 520),

  -- Turma 8B do professor principal
  ('d1000000-0000-0000-0001-000000000017', 'a3000000-0000-0000-0001-000000000006', 'e1000000-0000-0000-0001-000000000001', 'c1000000-0000-0000-0001-000000000001', '8EF', '8B', 2026, 'active', 780),
  ('d1000000-0000-0000-0001-000000000018', 'a3000000-0000-0000-0001-000000000007', 'e1000000-0000-0000-0001-000000000001', 'c1000000-0000-0000-0001-000000000001', '8EF', '8B', 2026, 'active', 710),
  ('d1000000-0000-0000-0001-000000000019', 'a3000000-0000-0000-0001-000000000008', 'e1000000-0000-0000-0001-000000000001', 'c1000000-0000-0000-0001-000000000001', '8EF', '8B', 2026, 'active', 650),
  ('d1000000-0000-0000-0001-000000000020', 'a3000000-0000-0000-0001-000000000009', 'e1000000-0000-0000-0001-000000000001', 'c1000000-0000-0000-0001-000000000001', '8EF', '8B', 2026, 'active', 600),
  ('d1000000-0000-0000-0001-000000000021', 'a3000000-0000-0000-0001-000000000010', 'e1000000-0000-0000-0001-000000000001', 'c1000000-0000-0000-0001-000000000001', '8EF', '8B', 2026, 'active', 550)
ON CONFLICT (user_id, edition_year) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════════════
-- COORDENADORES
-- O coordenador pode gerenciar varias escolas na mesma regiao
-- ═══════════════════════════════════════════════════════════════════════════

INSERT INTO enrollment.coordinators (id, user_id, school_id, active, edition_year)
VALUES
  -- Coordenador SP (coordenador@onee.gov.br) - gerencia escolas em SP
  ('c1000000-0000-0000-0001-000000000001', 'a0000000-0000-0000-0000-000000000003', 'e1000000-0000-0000-0001-000000000001', true, 2026),
  ('c1000000-0000-0000-0001-000000000002', 'a0000000-0000-0000-0000-000000000003', 'e1000000-0000-0000-0001-000000000002', true, 2026),
  ('c1000000-0000-0000-0001-000000000003', 'a0000000-0000-0000-0000-000000000003', 'e1000000-0000-0000-0001-000000000003', true, 2026),
  ('c1000000-0000-0000-0001-000000000004', 'a0000000-0000-0000-0000-000000000003', 'e1000000-0000-0000-0001-000000000004', true, 2026),
  ('c1000000-0000-0000-0001-000000000005', 'a0000000-0000-0000-0000-000000000003', 'e1000000-0000-0000-0001-000000000005', true, 2026)
ON CONFLICT (user_id, school_id, edition_year) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════════════
-- ARTICULADORES
-- ═══════════════════════════════════════════════════════════════════════════

INSERT INTO enrollment.articulators (id, user_id, distributor_id, active, edition_year)
VALUES
  ('ae100000-0000-0000-0001-000000000001', 'a0000000-0000-0000-0000-000000000005', 'd1000000-0000-0000-0001-000000000001', true, 2026)
ON CONFLICT (user_id, distributor_id, edition_year) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════════════
-- ADMINISTRADORES DE DISTRIBUIDORA
-- ═══════════════════════════════════════════════════════════════════════════

INSERT INTO enrollment.distributor_admins (id, user_id, distributor_id, active, edition_year)
VALUES
  ('da100000-0000-0000-0001-000000000001', 'a0000000-0000-0000-0000-000000000004', 'd1000000-0000-0000-0001-000000000001', true, 2026)
ON CONFLICT (user_id, distributor_id, edition_year) DO NOTHING;
