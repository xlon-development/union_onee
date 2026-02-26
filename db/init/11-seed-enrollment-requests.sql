-- ═══════════════════════════════════════════════════════════════════════════
-- ONEE 2026 - Seed Data: Enrollment Requests (Solicitacoes de Inscricao)
-- ═══════════════════════════════════════════════════════════════════════════

-- ───────────────────────────────────────────────────────────────────────────
-- Criar usuarios para solicitacoes de inscricao
-- ───────────────────────────────────────────────────────────────────────────
INSERT INTO auth.users (id, email, password_hash, full_name, cpf, role, email_verified, created_at) VALUES
-- Alunos que ainda nao estao inscritos (pendentes)
('d0000001-0001-0001-0001-000000000001', 'lucas.pereira.novo@email.com', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Lucas Pereira Silva', '12345678901', 'student', TRUE, NOW() - INTERVAL '2 days'),
('d0000001-0001-0001-0001-000000000002', 'julia.oliveira.nova@email.com', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Julia Oliveira Santos', '12345678902', 'student', TRUE, NOW() - INTERVAL '3 days'),
('d0000001-0001-0001-0001-000000000003', 'gabriel.costa.novo@email.com', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Gabriel Costa Lima', '12345678903', 'student', TRUE, NOW() - INTERVAL '4 days'),
('d0000001-0001-0001-0001-000000000004', 'mariana.santos.nova@email.com', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Mariana Santos Rocha', '12345678904', 'student', TRUE, NOW() - INTERVAL '5 days'),
('d0000001-0001-0001-0001-000000000005', 'rafael.lima.novo@email.com', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Rafael Lima Almeida', '12345678905', 'student', TRUE, NOW() - INTERVAL '6 days'),
('d0000001-0001-0001-0001-000000000006', 'beatriz.ferreira.nova@email.com', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Beatriz Ferreira Gomes', '12345678906', 'student', TRUE, NOW() - INTERVAL '7 days'),
('d0000001-0001-0001-0001-000000000007', 'pedro.martins.novo@email.com', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Pedro Martins Souza', '12345678907', 'student', TRUE, NOW() - INTERVAL '1 day'),
('d0000001-0001-0001-0001-000000000008', 'camila.ribeiro.nova@email.com', '$2a$12$NrckDBeC8/CwxBLuBSTiPe3fIt0n08CxujWkJahHGqiW2KrCcZIF6', 'Camila Ribeiro Dias', '12345678908', 'student', TRUE, NOW() - INTERVAL '1 day')
ON CONFLICT (email) DO NOTHING;

-- ───────────────────────────────────────────────────────────────────────────
-- Solicitacoes de inscricao de alunos
-- Usando escolas e professores existentes do seed
-- ───────────────────────────────────────────────────────────────────────────
INSERT INTO enrollment.student_enrollment_requests
(id, user_id, school_id, teacher_id, grade_level, requested_class, status, reviewed_by, reviewed_at, edition_year, created_at) VALUES
-- Pendentes para E.E. Alberto Santos Dumont (escola do professor principal)
('e0000001-0001-0001-0001-000000000001', 'd0000001-0001-0001-0001-000000000001',
 'e1000000-0000-0000-0001-000000000001',
 'c1000000-0000-0000-0001-000000000001',
 '8EF', '8A', 'pending', NULL, NULL, 2026, NOW() - INTERVAL '1 day'),

('e0000001-0001-0001-0001-000000000002', 'd0000001-0001-0001-0001-000000000002',
 'e1000000-0000-0000-0001-000000000001',
 'c1000000-0000-0000-0001-000000000001',
 '8EF', '8B', 'pending', NULL, NULL, 2026, NOW() - INTERVAL '2 days'),

('e0000001-0001-0001-0001-000000000003', 'd0000001-0001-0001-0001-000000000003',
 'e1000000-0000-0000-0001-000000000001',
 'c1000000-0000-0000-0001-000000000002',
 '9EF', '9A', 'pending', NULL, NULL, 2026, NOW() - INTERVAL '3 days'),

-- Aprovadas
('e0000001-0001-0001-0001-000000000004', 'd0000001-0001-0001-0001-000000000004',
 'e1000000-0000-0000-0001-000000000001',
 'c1000000-0000-0000-0001-000000000001',
 '8EF', '8A', 'approved',
 'a0000000-0000-0000-0000-000000000006',
 NOW() - INTERVAL '1 day', 2026, NOW() - INTERVAL '4 days'),

('e0000001-0001-0001-0001-000000000005', 'd0000001-0001-0001-0001-000000000005',
 'e1000000-0000-0000-0001-000000000001',
 'c1000000-0000-0000-0001-000000000001',
 '9EF', '9B', 'approved',
 'a0000000-0000-0000-0000-000000000006',
 NOW() - INTERVAL '2 days', 2026, NOW() - INTERVAL '5 days'),

-- Rejeitada
('e0000001-0001-0001-0001-000000000006', 'd0000001-0001-0001-0001-000000000006',
 'e1000000-0000-0000-0001-000000000001',
 'c1000000-0000-0000-0001-000000000001',
 '8EF', '8B', 'rejected',
 'a0000000-0000-0000-0000-000000000006',
 NOW() - INTERVAL '3 days', 2026, NOW() - INTERVAL '6 days'),

-- Mais pendentes para outras escolas (Campinas e Santos)
('e0000001-0001-0001-0001-000000000007', 'd0000001-0001-0001-0001-000000000007',
 'e1000000-0000-0000-0001-000000000002',
 'c1000000-0000-0000-0001-000000000004',
 '8EF', '8A', 'pending', NULL, NULL, 2026, NOW() - INTERVAL '1 day'),

('e0000001-0001-0001-0001-000000000008', 'd0000001-0001-0001-0001-000000000008',
 'e1000000-0000-0000-0001-000000000003',
 NULL, '9EF', '9A', 'pending', NULL, NULL, 2026, NOW() - INTERVAL '1 day')
ON CONFLICT DO NOTHING;

-- ───────────────────────────────────────────────────────────────────────────
-- Solicitacoes de inscricao de escolas
-- ───────────────────────────────────────────────────────────────────────────
INSERT INTO enrollment.school_enrollment_requests
(id, school_id, requested_by, estimated_teachers, estimated_students, status, reviewed_by, reviewed_at, edition_year, created_at) VALUES
-- Pendentes
('f0000001-0001-0001-0001-000000000001',
 'e1000000-0000-0000-0001-000000000004',
 'a0000000-0000-0000-0000-000000000003',
 5, 120, 'pending', NULL, NULL, 2026, NOW() - INTERVAL '2 days'),

('f0000001-0001-0001-0001-000000000002',
 'e1000000-0000-0000-0001-000000000005',
 'a0000000-0000-0000-0000-000000000003',
 4, 95, 'pending', NULL, NULL, 2026, NOW() - INTERVAL '3 days'),

-- Aprovada
('f0000001-0001-0001-0001-000000000003',
 'e1000000-0000-0000-0001-000000000001',
 'a0000000-0000-0000-0000-000000000003',
 6, 145, 'approved',
 'a0000000-0000-0000-0000-000000000002',
 NOW() - INTERVAL '5 days', 2026, NOW() - INTERVAL '10 days')
ON CONFLICT DO NOTHING;
