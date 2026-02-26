-- ============================================================================
-- ONEE 2026 - Seed de Conteudo Educacional
-- Baseado no conteudo programatico oficial da ONEE
-- ============================================================================

-- ═══════════════════════════════════════════════════════════════════════════
-- TRILHAS DE APRENDIZADO (Learning Paths)
-- ═══════════════════════════════════════════════════════════════════════════

INSERT INTO pedagogy.learning_paths (id, title, description, grade_level, sequence, duration_min, edition_year)
VALUES
  -- Trilha 8o Ano
  (
    'b0000000-0000-0000-0001-000000000001',
    'Jornada da Eficiencia Energetica - 8o Ano',
    'Trilha completa de aprendizado sobre eficiencia energetica para estudantes do 8o ano do ensino fundamental, alinhada com as habilidades da BNCC.',
    '8',
    1,
    240,
    2026
  ),
  -- Trilha 9o Ano
  (
    'b0000000-0000-0000-0001-000000000002',
    'Jornada da Eficiencia Energetica - 9o Ano',
    'Trilha avancada de eficiencia energetica para estudantes do 9o ano, com foco em sustentabilidade e impactos ambientais.',
    '9',
    1,
    280,
    2026
  );

-- ═══════════════════════════════════════════════════════════════════════════
-- MODULOS - Trilha 8o Ano
-- ═══════════════════════════════════════════════════════════════════════════

INSERT INTO pedagogy.modules (id, path_id, title, description, sequence)
VALUES
  -- Modulo 1: Calculos de Consumo
  (
    'c0000000-0000-0000-0001-000000000001',
    'b0000000-0000-0000-0001-000000000001',
    'Calculos de Consumo e Faturamento',
    'Aprenda a calcular o consumo de energia eletrica e entenda sua conta de luz.',
    1
  ),
  -- Modulo 2: Eficiencia Energetica
  (
    'c0000000-0000-0000-0001-000000000002',
    'b0000000-0000-0000-0001-000000000001',
    'Eficiencia Energetica',
    'Conceitos fundamentais de eficiencia energetica, etiquetas ENCE e Selo Procel.',
    2
  ),
  -- Modulo 3: Equipamentos Domesticos
  (
    'c0000000-0000-0000-0001-000000000003',
    'b0000000-0000-0000-0001-000000000001',
    'Uso Eficiente de Equipamentos Domesticos',
    'Como usar eletrodomesticos de forma eficiente e economizar energia.',
    3
  ),
  -- Modulo 4: Opcoes Sustentaveis
  (
    'c0000000-0000-0000-0001-000000000004',
    'b0000000-0000-0000-0001-000000000001',
    'Opcoes Sustentaveis',
    'Alternativas sustentaveis para economia de energia em residencias.',
    4
  ),
  -- Modulo 5: Matriz Energetica
  (
    'c0000000-0000-0000-0001-000000000005',
    'b0000000-0000-0000-0001-000000000001',
    'Matriz Energetica Brasileira',
    'Conheca as fontes de energia do Brasil e seus impactos ambientais.',
    5
  );

-- ═══════════════════════════════════════════════════════════════════════════
-- MODULOS - Trilha 9o Ano
-- ═══════════════════════════════════════════════════════════════════════════

INSERT INTO pedagogy.modules (id, path_id, title, description, sequence)
VALUES
  -- Modulo 1: Instalacoes Eletricas
  (
    'c0000000-0000-0000-0002-000000000001',
    'b0000000-0000-0000-0001-000000000002',
    'Instalacoes Eletricas Residenciais',
    'Circuitos eletricos, dimensionamento e seguranca em instalacoes residenciais.',
    1
  ),
  -- Modulo 2: Seguranca Eletrica
  (
    'c0000000-0000-0000-0002-000000000002',
    'b0000000-0000-0000-0001-000000000002',
    'Seguranca Eletrica',
    'Normas de seguranca, aterramento e protecao contra choques eletricos.',
    2
  ),
  -- Modulo 3: Qualidade de Energia
  (
    'c0000000-0000-0000-0002-000000000003',
    'b0000000-0000-0000-0001-000000000002',
    'Qualidade de Energia',
    'Indicadores de continuidade e qualidade do fornecimento de energia.',
    3
  ),
  -- Modulo 4: Politicas Publicas
  (
    'c0000000-0000-0000-0002-000000000004',
    'b0000000-0000-0000-0001-000000000002',
    'Politicas Publicas e Sustentabilidade',
    'ODS 7, Tarifa Social e politicas de eficiencia energetica no Brasil.',
    4
  );

-- ═══════════════════════════════════════════════════════════════════════════
-- CONTEUDOS - Modulo 1 (Calculos de Consumo)
-- ═══════════════════════════════════════════════════════════════════════════

INSERT INTO pedagogy.contents (id, module_id, path_id, title, description, type, duration_min, sequence, points, media_url, content_data)
VALUES
  -- Aula 1: Introducao ao Consumo de Energia
  (
    'd0000000-0000-0000-0001-000000000001',
    'c0000000-0000-0000-0001-000000000001',
    'b0000000-0000-0000-0001-000000000001',
    'O que e kWh? Entendendo o Consumo de Energia',
    'Aprenda o que significa quilowatt-hora e como a energia e medida em sua casa.',
    'video',
    15,
    1,
    50,
    '/video.mp4',
    '{"transcript": true, "subtitles": ["pt-BR"]}'
  ),
  -- Aula 2: Como Calcular o Consumo
  (
    'd0000000-0000-0000-0001-000000000002',
    'c0000000-0000-0000-0001-000000000001',
    'b0000000-0000-0000-0001-000000000001',
    'Calculando o Consumo dos Eletrodomesticos',
    'Formula pratica: Potencia (W) x Tempo (h) / 1000 = kWh. Exemplos com chuveiro, geladeira e TV.',
    'material',
    20,
    2,
    50,
    NULL,
    '{"formula": "kWh = (Potencia_W × Horas) / 1000", "examples": [{"device": "Chuveiro 5500W", "hours": 0.5, "kwh": 2.75}, {"device": "Geladeira 150W", "hours": 24, "kwh": 3.6}]}'
  ),
  -- Aula 3: Atividade Pratica
  (
    'd0000000-0000-0000-0001-000000000003',
    'c0000000-0000-0000-0001-000000000001',
    'b0000000-0000-0000-0001-000000000001',
    'Atividade: Calculadora de Consumo',
    'Calcule o consumo mensal dos aparelhos da sua casa usando a formula aprendida.',
    'activity',
    25,
    3,
    100,
    NULL,
    '{"type": "calculator", "devices": ["chuveiro", "geladeira", "tv", "ar_condicionado", "lampadas"], "goal": "Calcular consumo mensal total"}'
  ),
  -- Aula 4: Entendendo a Conta de Luz
  (
    'd0000000-0000-0000-0001-000000000004',
    'c0000000-0000-0000-0001-000000000001',
    'b0000000-0000-0000-0001-000000000001',
    'Sua Conta de Luz Explicada',
    'Entenda todos os componentes da sua fatura: consumo, tributos (ICMS, PIS, COFINS), bandeira tarifaria e CIP.',
    'interactive',
    20,
    4,
    75,
    NULL,
    '{"type": "interactive_bill", "components": ["consumo_kwh", "tarifa", "icms", "pis_cofins", "cip", "bandeira"]}'
  );

-- ═══════════════════════════════════════════════════════════════════════════
-- CONTEUDOS - Modulo 2 (Eficiencia Energetica)
-- ═══════════════════════════════════════════════════════════════════════════

INSERT INTO pedagogy.contents (id, module_id, path_id, title, description, type, duration_min, sequence, points, media_url, content_data)
VALUES
  (
    'd0000000-0000-0000-0002-000000000001',
    'c0000000-0000-0000-0001-000000000002',
    'b0000000-0000-0000-0001-000000000001',
    'O que e Eficiencia Energetica?',
    'Conceito fundamental: fazer mais com menos energia. A relacao entre consumo e beneficio.',
    'video',
    12,
    1,
    50,
    '/video.mp4',
    '{}'
  ),
  (
    'd0000000-0000-0000-0002-000000000002',
    'c0000000-0000-0000-0001-000000000002',
    'b0000000-0000-0000-0001-000000000001',
    'Etiqueta ENCE e Selo Procel',
    'Aprenda a ler e interpretar as etiquetas de eficiencia energetica dos eletrodomesticos.',
    'material',
    15,
    2,
    50,
    NULL,
    '{"labels": ["A", "B", "C", "D", "E"], "procel_info": "Selo concedido aos produtos mais eficientes", "ence_info": "Etiqueta Nacional de Conservacao de Energia"}'
  ),
  (
    'd0000000-0000-0000-0002-000000000003',
    'c0000000-0000-0000-0001-000000000002',
    'b0000000-0000-0000-0001-000000000001',
    'LED vs Fluorescente vs Incandescente',
    'Comparacao tecnologica entre tipos de lampadas. Por que LED e mais eficiente?',
    'interactive',
    18,
    3,
    75,
    NULL,
    '{"comparison": {"led": {"power": 9, "lumens": 806, "life_hours": 25000}, "fluorescent": {"power": 15, "lumens": 800, "life_hours": 8000}, "incandescent": {"power": 60, "lumens": 800, "life_hours": 1000}}}'
  ),
  (
    'd0000000-0000-0000-0002-000000000004',
    'c0000000-0000-0000-0001-000000000002',
    'b0000000-0000-0000-0001-000000000001',
    'Payback: Quando o Investimento Compensa?',
    'Aprenda a calcular o tempo de retorno ao comprar um equipamento mais eficiente.',
    'material',
    20,
    4,
    75,
    NULL,
    '{"formula": "Payback = (Custo_Novo - Custo_Antigo) / (Economia_Mensal)", "example": "Ar condicionado inverter"}'
  ),
  (
    'd0000000-0000-0000-0002-000000000005',
    'c0000000-0000-0000-0001-000000000002',
    'b0000000-0000-0000-0001-000000000001',
    'Game: Escolha o Equipamento Certo',
    'Jogo interativo para praticar a escolha de equipamentos eficientes.',
    'game',
    15,
    5,
    100,
    NULL,
    '{"game_type": "choice_game", "scenarios": 10, "time_limit_sec": 300}'
  );

-- ═══════════════════════════════════════════════════════════════════════════
-- CONTEUDOS - Modulo 3 (Equipamentos Domesticos)
-- ═══════════════════════════════════════════════════════════════════════════

INSERT INTO pedagogy.contents (id, module_id, path_id, title, description, type, duration_min, sequence, points, media_url, content_data)
VALUES
  (
    'd0000000-0000-0000-0003-000000000001',
    'c0000000-0000-0000-0001-000000000003',
    'b0000000-0000-0000-0001-000000000001',
    'Chuveiro Eletrico: Vilao ou Mocinho?',
    'O chuveiro pode representar ate 30% da conta de luz. Aprenda a usar de forma eficiente.',
    'video',
    12,
    1,
    50,
    '/video.mp4',
    '{"topics": ["posicao_verao_inverno", "tempo_banho", "potencia", "alternativas"]}'
  ),
  (
    'd0000000-0000-0000-0003-000000000002',
    'c0000000-0000-0000-0001-000000000003',
    'b0000000-0000-0000-0001-000000000001',
    'Geladeira: 24h Ligada!',
    'Dicas para manter sua geladeira eficiente: temperatura ideal, organizacao, vedacao.',
    'material',
    15,
    2,
    50,
    NULL,
    '{"tips": ["temperatura_ideal_5c", "nao_colocar_quente", "verificar_borracha", "descongelar", "posicao_longe_calor"]}'
  ),
  (
    'd0000000-0000-0000-0003-000000000003',
    'c0000000-0000-0000-0001-000000000003',
    'b0000000-0000-0000-0001-000000000001',
    'Ar Condicionado Inverter',
    'Entenda a tecnologia inverter e por que ela economiza ate 40% de energia.',
    'video',
    15,
    3,
    50,
    '/video.mp4',
    '{"comparison": "convencional_vs_inverter", "savings": "ate_40_porcento"}'
  ),
  (
    'd0000000-0000-0000-0003-000000000004',
    'c0000000-0000-0000-0001-000000000003',
    'b0000000-0000-0000-0001-000000000001',
    'Desafio: Auditoria Energetica em Casa',
    'Faca uma auditoria energetica na sua casa e identifique oportunidades de economia.',
    'activity',
    30,
    4,
    150,
    NULL,
    '{"checklist": ["listar_aparelhos", "verificar_etiquetas", "calcular_consumo", "identificar_desperdicios", "propor_melhorias"]}'
  );

-- ═══════════════════════════════════════════════════════════════════════════
-- CONTEUDOS - Modulo 4 (Opcoes Sustentaveis)
-- ═══════════════════════════════════════════════════════════════════════════

INSERT INTO pedagogy.contents (id, module_id, path_id, title, description, type, duration_min, sequence, points, media_url, content_data)
VALUES
  (
    'd0000000-0000-0000-0004-000000000001',
    'c0000000-0000-0000-0001-000000000004',
    'b0000000-0000-0000-0001-000000000001',
    'Energia Solar Fotovoltaica',
    'Como funcionam as placas solares e como gerar sua propria energia.',
    'video',
    18,
    1,
    50,
    '/video.mp4',
    '{"topics": ["como_funciona", "geracao_distribuida", "net_metering", "payback_medio"]}'
  ),
  (
    'd0000000-0000-0000-0004-000000000002',
    'c0000000-0000-0000-0001-000000000004',
    'b0000000-0000-0000-0001-000000000001',
    'Aquecedor Solar de Agua',
    'Alternativa eficiente para aquecer agua sem usar chuveiro eletrico.',
    'material',
    12,
    2,
    50,
    NULL,
    '{"components": ["coletor_solar", "reservatorio_termico", "tubulacao"], "economy": "ate_80_porcento_chuveiro"}'
  ),
  (
    'd0000000-0000-0000-0004-000000000003',
    'c0000000-0000-0000-0001-000000000004',
    'b0000000-0000-0000-0001-000000000001',
    'Arquitetura Bioclimatica',
    'Ventilacao natural, iluminacao natural, telhado verde e outras solucoes passivas.',
    'interactive',
    20,
    3,
    75,
    NULL,
    '{"solutions": ["ventilacao_cruzada", "brise_soleil", "telhado_verde", "janelas_estrategicas", "cores_claras"]}'
  ),
  (
    'd0000000-0000-0000-0004-000000000004',
    'c0000000-0000-0000-0001-000000000004',
    'b0000000-0000-0000-0001-000000000001',
    'Projeto: Casa Sustentavel',
    'Projete uma casa sustentavel aplicando os conceitos aprendidos.',
    'activity',
    40,
    4,
    200,
    NULL,
    '{"project_type": "design", "requirements": ["energia_solar", "iluminacao_natural", "ventilacao", "aquecimento_agua"]}'
  );

-- ═══════════════════════════════════════════════════════════════════════════
-- CONTEUDOS - Modulo 5 (Matriz Energetica)
-- ═══════════════════════════════════════════════════════════════════════════

INSERT INTO pedagogy.contents (id, module_id, path_id, title, description, type, duration_min, sequence, points, media_url, content_data)
VALUES
  (
    'd0000000-0000-0000-0005-000000000001',
    'c0000000-0000-0000-0001-000000000005',
    'b0000000-0000-0000-0001-000000000001',
    'Matriz Energetica Brasileira',
    'Conheca as principais fontes de energia do Brasil: hidrica, eolica, solar, termica e nuclear.',
    'video',
    20,
    1,
    50,
    '/video.mp4',
    '{"sources": {"hidrica": 65, "eolica": 12, "solar": 5, "termica": 10, "nuclear": 2, "outras": 6}}'
  ),
  (
    'd0000000-0000-0000-0005-000000000002',
    'c0000000-0000-0000-0001-000000000005',
    'b0000000-0000-0000-0001-000000000001',
    'Fontes Renovaveis vs Nao Renovaveis',
    'Diferencas entre fontes limpas/renovaveis e fontes fosseis/nao renovaveis.',
    'material',
    15,
    2,
    50,
    NULL,
    '{"renewable": ["hidrica", "eolica", "solar", "biomassa"], "non_renewable": ["petroleo", "gas_natural", "carvao", "nuclear"]}'
  ),
  (
    'd0000000-0000-0000-0005-000000000003',
    'c0000000-0000-0000-0001-000000000005',
    'b0000000-0000-0000-0001-000000000001',
    'Impactos Ambientais da Geracao de Energia',
    'Analise os impactos de cada fonte: emisoes de CO2, uso de agua, residuos.',
    'interactive',
    18,
    3,
    75,
    NULL,
    '{"impacts": {"hidrica": "inundacao_areas", "termica": "emissao_co2", "nuclear": "residuos_radioativos", "eolica": "impacto_aves", "solar": "uso_espaco"}}'
  ),
  (
    'd0000000-0000-0000-0005-000000000004',
    'c0000000-0000-0000-0001-000000000005',
    'b0000000-0000-0000-0001-000000000001',
    'Quiz: Fontes de Energia',
    'Teste seus conhecimentos sobre a matriz energetica brasileira.',
    'activity',
    15,
    4,
    100,
    NULL,
    '{"quiz_type": "multiple_choice", "questions": 10}'
  );

-- ═══════════════════════════════════════════════════════════════════════════
-- BANCOS DE QUESTOES
-- ═══════════════════════════════════════════════════════════════════════════

INSERT INTO assessment.question_banks (id, title, description, category, grade_level, tags)
VALUES
  (
    'e0000000-0000-0000-0001-000000000001',
    'Calculos de Consumo - 8o Ano',
    'Questoes sobre calculo de consumo de energia eletrica, kWh e faturamento.',
    'consumo',
    '8',
    ARRAY['kWh', 'consumo', 'fatura', 'conta_luz', 'calculo']
  ),
  (
    'e0000000-0000-0000-0001-000000000002',
    'Eficiencia Energetica - 8o Ano',
    'Questoes sobre eficiencia energetica, etiquetas ENCE e Selo Procel.',
    'eficiencia',
    '8',
    ARRAY['eficiencia', 'ENCE', 'Procel', 'LED', 'inverter']
  ),
  (
    'e0000000-0000-0000-0001-000000000003',
    'Matriz Energetica - 8o e 9o Ano',
    'Questoes sobre fontes de energia, renovaveis e impactos ambientais.',
    'matriz_energetica',
    '8',
    ARRAY['hidreletrica', 'eolica', 'solar', 'renovavel', 'impacto_ambiental']
  ),
  (
    'e0000000-0000-0000-0001-000000000004',
    'Seguranca Eletrica - 9o Ano',
    'Questoes sobre seguranca em instalacoes eletricas residenciais.',
    'seguranca',
    '9',
    ARRAY['aterramento', 'disjuntor', 'choque', 'normas', 'DPS']
  );

-- ═══════════════════════════════════════════════════════════════════════════
-- QUESTOES - Banco 1 (Calculos de Consumo)
-- ═══════════════════════════════════════════════════════════════════════════

INSERT INTO assessment.questions (id, bank_id, type, content, correct_answer, options, points, difficulty, explanation)
VALUES
  (
    'f0000000-0000-0000-0001-000000000001',
    'e0000000-0000-0000-0001-000000000001',
    'multiple_choice',
    '{"text": "Um chuveiro eletrico de 5500W e usado por 30 minutos diarios durante 30 dias. Qual o consumo mensal em kWh?"}',
    '{"answer": "B", "value": "82.5 kWh"}',
    '[{"id": "A", "text": "55 kWh"}, {"id": "B", "text": "82.5 kWh"}, {"id": "C", "text": "165 kWh"}, {"id": "D", "text": "27.5 kWh"}]',
    10,
    'medium',
    'Calculo: 5500W x 0.5h x 30 dias / 1000 = 82.5 kWh'
  ),
  (
    'f0000000-0000-0000-0001-000000000002',
    'e0000000-0000-0000-0001-000000000001',
    'multiple_choice',
    '{"text": "Qual a formula correta para calcular o consumo de energia em kWh?"}',
    '{"answer": "A", "value": "Potencia (W) × Tempo (h) / 1000"}',
    '[{"id": "A", "text": "Potencia (W) x Tempo (h) / 1000"}, {"id": "B", "text": "Potencia (W) x Tempo (h) x 1000"}, {"id": "C", "text": "Potencia (W) / Tempo (h) / 1000"}, {"id": "D", "text": "Potencia (W) + Tempo (h) / 1000"}]',
    10,
    'easy',
    'A formula correta e: kWh = Potencia (em Watts) × Tempo (em horas) / 1000'
  ),
  (
    'f0000000-0000-0000-0001-000000000003',
    'e0000000-0000-0000-0001-000000000001',
    'multiple_choice',
    '{"text": "O que representa a bandeira tarifaria vermelha na conta de luz?"}',
    '{"answer": "C", "value": "Custo de geracao mais alto devido a condicoes desfavoraveis"}',
    '[{"id": "A", "text": "Desconto especial para consumidores"}, {"id": "B", "text": "Isencao de impostos"}, {"id": "C", "text": "Custo de geracao mais alto devido a condicoes desfavoraveis"}, {"id": "D", "text": "Consumo acima da media"}]',
    10,
    'easy',
    'A bandeira vermelha indica que as usinas termeletricas estao sendo usadas, elevando o custo de geracao.'
  ),
  (
    'f0000000-0000-0000-0001-000000000004',
    'e0000000-0000-0000-0001-000000000001',
    'multiple_choice',
    '{"text": "Uma lampada de 15W fica ligada 8 horas por dia durante 30 dias. Qual o custo mensal se o kWh custa R$ 0,75?"}',
    '{"answer": "B", "value": "R$ 2,70"}',
    '[{"id": "A", "text": "R$ 0,90"}, {"id": "B", "text": "R$ 2,70"}, {"id": "C", "text": "R$ 3,60"}, {"id": "D", "text": "R$ 9,00"}]',
    10,
    'hard',
    'Consumo: 15W x 8h x 30dias / 1000 = 3.6 kWh. Custo: 3.6 x R$ 0,75 = R$ 2,70'
  ),
  (
    'f0000000-0000-0000-0001-000000000005',
    'e0000000-0000-0000-0001-000000000001',
    'true_false',
    '{"text": "ICMS, PIS e COFINS sao tributos cobrados na conta de energia eletrica."}',
    '{"answer": true}',
    null,
    10,
    'easy',
    'Correto. ICMS e um imposto estadual, enquanto PIS e COFINS sao contribuicoes federais.'
  );

-- ═══════════════════════════════════════════════════════════════════════════
-- QUESTOES - Banco 2 (Eficiencia Energetica)
-- ═══════════════════════════════════════════════════════════════════════════

INSERT INTO assessment.questions (id, bank_id, type, content, correct_answer, options, points, difficulty, explanation)
VALUES
  (
    'f0000000-0000-0000-0002-000000000001',
    'e0000000-0000-0000-0001-000000000002',
    'multiple_choice',
    '{"text": "Qual e a classificacao mais eficiente na etiqueta ENCE (Etiqueta Nacional de Conservacao de Energia)?"}',
    '{"answer": "A", "value": "A"}',
    '[{"id": "A", "text": "A"}, {"id": "B", "text": "B"}, {"id": "C", "text": "E"}, {"id": "D", "text": "Procel"}]',
    10,
    'easy',
    'A classificacao A e a mais eficiente, indicando menor consumo de energia para o mesmo desempenho.'
  ),
  (
    'f0000000-0000-0000-0002-000000000002',
    'e0000000-0000-0000-0001-000000000002',
    'multiple_choice',
    '{"text": "Comparando lampadas de mesma luminosidade (800 lumens), qual consome MENOS energia?"}',
    '{"answer": "C", "value": "LED 9W"}',
    '[{"id": "A", "text": "Incandescente 60W"}, {"id": "B", "text": "Fluorescente 15W"}, {"id": "C", "text": "LED 9W"}, {"id": "D", "text": "Halogena 42W"}]',
    10,
    'easy',
    'A lampada LED de 9W e a mais eficiente, produzindo 800 lumens com menor consumo.'
  ),
  (
    'f0000000-0000-0000-0002-000000000003',
    'e0000000-0000-0000-0001-000000000002',
    'multiple_choice',
    '{"text": "O que significa a tecnologia Inverter em ar condicionado?"}',
    '{"answer": "B", "value": "O compressor varia a velocidade conforme a necessidade"}',
    '[{"id": "A", "text": "O aparelho inverte o fluxo de ar"}, {"id": "B", "text": "O compressor varia a velocidade conforme a necessidade"}, {"id": "C", "text": "O aparelho funciona apenas com energia solar"}, {"id": "D", "text": "O refrigerante e ecologico"}]',
    10,
    'medium',
    'A tecnologia Inverter permite que o compressor varie sua velocidade, evitando ligar/desligar constante e economizando ate 40%.'
  ),
  (
    'f0000000-0000-0000-0002-000000000004',
    'e0000000-0000-0000-0001-000000000002',
    'multiple_choice',
    '{"text": "O Selo Procel e concedido a produtos que:"}',
    '{"answer": "A", "value": "Apresentam os melhores indices de eficiencia em sua categoria"}',
    '[{"id": "A", "text": "Apresentam os melhores indices de eficiencia em sua categoria"}, {"id": "B", "text": "Sao fabricados no Brasil"}, {"id": "C", "text": "Custam menos que os concorrentes"}, {"id": "D", "text": "Usam energia solar"}]',
    10,
    'easy',
    'O Selo Procel destaca os produtos com melhor eficiencia energetica, incentivando o consumo consciente.'
  ),
  (
    'f0000000-0000-0000-0002-000000000005',
    'e0000000-0000-0000-0001-000000000002',
    'multiple_choice',
    '{"text": "Se um ar condicionado convencional custa R$ 1.500 e um inverter custa R$ 2.500, com economia mensal de R$ 50, em quanto tempo o investimento se paga?"}',
    '{"answer": "C", "value": "20 meses"}',
    '[{"id": "A", "text": "10 meses"}, {"id": "B", "text": "15 meses"}, {"id": "C", "text": "20 meses"}, {"id": "D", "text": "50 meses"}]',
    10,
    'hard',
    'Payback = (R$ 2.500 - R$ 1.500) / R$ 50 = 20 meses para recuperar o investimento adicional.'
  );

-- ═══════════════════════════════════════════════════════════════════════════
-- QUESTOES - Banco 3 (Matriz Energetica)
-- ═══════════════════════════════════════════════════════════════════════════

INSERT INTO assessment.questions (id, bank_id, type, content, correct_answer, options, points, difficulty, explanation)
VALUES
  (
    'f0000000-0000-0000-0003-000000000001',
    'e0000000-0000-0000-0001-000000000003',
    'multiple_choice',
    '{"text": "Qual e a principal fonte de energia eletrica no Brasil?"}',
    '{"answer": "B", "value": "Hidreletrica"}',
    '[{"id": "A", "text": "Termoeletrica"}, {"id": "B", "text": "Hidreletrica"}, {"id": "C", "text": "Eolica"}, {"id": "D", "text": "Nuclear"}]',
    10,
    'easy',
    'A energia hidreletrica representa cerca de 65% da matriz eletrica brasileira.'
  ),
  (
    'f0000000-0000-0000-0003-000000000002',
    'e0000000-0000-0000-0001-000000000003',
    'multiple_choice',
    '{"text": "Qual destas fontes de energia e considerada NAO renovavel?"}',
    '{"answer": "D", "value": "Gas natural"}',
    '[{"id": "A", "text": "Eolica"}, {"id": "B", "text": "Solar"}, {"id": "C", "text": "Biomassa"}, {"id": "D", "text": "Gas natural"}]',
    10,
    'easy',
    'Gas natural e um combustivel fossil, portanto nao renovavel. Eolica, solar e biomassa sao renovaveis.'
  ),
  (
    'f0000000-0000-0000-0003-000000000003',
    'e0000000-0000-0000-0001-000000000003',
    'multiple_choice',
    '{"text": "Qual impacto ambiental esta mais associado as usinas hidreletricas?"}',
    '{"answer": "A", "value": "Inundacao de grandes areas e alteracao de ecossistemas"}',
    '[{"id": "A", "text": "Inundacao de grandes areas e alteracao de ecossistemas"}, {"id": "B", "text": "Emissao de gases de efeito estufa"}, {"id": "C", "text": "Geracao de residuos radioativos"}, {"id": "D", "text": "Poluicao sonora intensa"}]',
    10,
    'medium',
    'A construcao de barragens alaga grandes areas, impactando fauna, flora e comunidades locais.'
  ),
  (
    'f0000000-0000-0000-0003-000000000004',
    'e0000000-0000-0000-0001-000000000003',
    'true_false',
    '{"text": "A energia nuclear e considerada uma fonte renovavel de energia."}',
    '{"answer": false}',
    null,
    10,
    'easy',
    'Falso. A energia nuclear usa uranio, que e um recurso finito, portanto e nao renovavel.'
  ),
  (
    'f0000000-0000-0000-0003-000000000005',
    'e0000000-0000-0000-0001-000000000003',
    'multiple_choice',
    '{"text": "O ODS 7 da ONU trata de:"}',
    '{"answer": "C", "value": "Energia limpa e acessivel"}',
    '[{"id": "A", "text": "Educacao de qualidade"}, {"id": "B", "text": "Agua potavel e saneamento"}, {"id": "C", "text": "Energia limpa e acessivel"}, {"id": "D", "text": "Trabalho decente e crescimento economico"}]',
    10,
    'medium',
    'O Objetivo de Desenvolvimento Sustentavel 7 visa garantir acesso a energia barata, confiavel, sustentavel e renovavel.'
  );

-- ═══════════════════════════════════════════════════════════════════════════
-- EXAMES (Provas)
-- ═══════════════════════════════════════════════════════════════════════════

INSERT INTO assessment.exams (id, title, description, instructions, grade_level, edition_year, exam_type, time_limit_min, passing_score, shuffle_questions, status, available_from, available_until, question_count, total_points)
VALUES
  (
    'a0000090-0000-0000-0001-000000000001',
    'Simulado ONEE 2026 - 8o Ano - Fase 1',
    'Simulado preparatorio para a primeira fase da ONEE 2026, nivel 8o ano.',
    'Voce tera 2 horas para responder 15 questoes. Leia com atencao cada pergunta antes de responder. Boa prova!',
    '8',
    2026,
    'simulado',
    120,
    70.00,
    true,
    'active',
    '2026-01-01 00:00:00',
    '2026-12-31 23:59:59',
    15,
    150
  ),
  (
    'a0000090-0000-0000-0001-000000000002',
    'Quiz Rapido - Eficiencia Energetica',
    'Quiz rapido para testar seus conhecimentos sobre eficiencia energetica.',
    'Responda as 5 questoes em ate 15 minutos. Boa sorte!',
    '8',
    2026,
    'quiz',
    15,
    60.00,
    true,
    'active',
    '2026-01-01 00:00:00',
    '2026-12-31 23:59:59',
    5,
    50
  );

-- Associar questoes aos exames
INSERT INTO assessment.exam_questions (exam_id, question_id, position, points)
VALUES
  -- Simulado 8o Ano
  ('a0000090-0000-0000-0001-000000000001', 'f0000000-0000-0000-0001-000000000001', 1, 10),
  ('a0000090-0000-0000-0001-000000000001', 'f0000000-0000-0000-0001-000000000002', 2, 10),
  ('a0000090-0000-0000-0001-000000000001', 'f0000000-0000-0000-0001-000000000003', 3, 10),
  ('a0000090-0000-0000-0001-000000000001', 'f0000000-0000-0000-0001-000000000004', 4, 10),
  ('a0000090-0000-0000-0001-000000000001', 'f0000000-0000-0000-0001-000000000005', 5, 10),
  ('a0000090-0000-0000-0001-000000000001', 'f0000000-0000-0000-0002-000000000001', 6, 10),
  ('a0000090-0000-0000-0001-000000000001', 'f0000000-0000-0000-0002-000000000002', 7, 10),
  ('a0000090-0000-0000-0001-000000000001', 'f0000000-0000-0000-0002-000000000003', 8, 10),
  ('a0000090-0000-0000-0001-000000000001', 'f0000000-0000-0000-0002-000000000004', 9, 10),
  ('a0000090-0000-0000-0001-000000000001', 'f0000000-0000-0000-0002-000000000005', 10, 10),
  ('a0000090-0000-0000-0001-000000000001', 'f0000000-0000-0000-0003-000000000001', 11, 10),
  ('a0000090-0000-0000-0001-000000000001', 'f0000000-0000-0000-0003-000000000002', 12, 10),
  ('a0000090-0000-0000-0001-000000000001', 'f0000000-0000-0000-0003-000000000003', 13, 10),
  ('a0000090-0000-0000-0001-000000000001', 'f0000000-0000-0000-0003-000000000004', 14, 10),
  ('a0000090-0000-0000-0001-000000000001', 'f0000000-0000-0000-0003-000000000005', 15, 10),
  -- Quiz Rapido
  ('a0000090-0000-0000-0001-000000000002', 'f0000000-0000-0000-0002-000000000001', 1, 10),
  ('a0000090-0000-0000-0001-000000000002', 'f0000000-0000-0000-0002-000000000002', 2, 10),
  ('a0000090-0000-0000-0001-000000000002', 'f0000000-0000-0000-0002-000000000003', 3, 10),
  ('a0000090-0000-0000-0001-000000000002', 'f0000000-0000-0000-0002-000000000004', 4, 10),
  ('a0000090-0000-0000-0001-000000000002', 'f0000000-0000-0000-0002-000000000005', 5, 10);

-- ═══════════════════════════════════════════════════════════════════════════
-- BADGES (Gamificacao)
-- ═══════════════════════════════════════════════════════════════════════════

INSERT INTO pedagogy.badges (id, name, description, category, points, criteria)
VALUES
  (
    'a00000b0-0000-0000-0001-000000000001',
    'Primeiro Passo',
    'Completou seu primeiro conteudo na plataforma.',
    'iniciante',
    10,
    '{"type": "content_completed", "count": 1}'
  ),
  (
    'a00000b0-0000-0000-0001-000000000002',
    'Estudante Dedicado',
    'Completou 10 conteudos na plataforma.',
    'progresso',
    50,
    '{"type": "content_completed", "count": 10}'
  ),
  (
    'a00000b0-0000-0000-0001-000000000003',
    'Mestre da Eficiencia',
    'Completou todo o modulo de Eficiencia Energetica.',
    'modulo',
    100,
    '{"type": "module_completed", "module_id": "c0000000-0000-0000-0001-000000000002"}'
  ),
  (
    'a00000b0-0000-0000-0001-000000000004',
    'Nota Maxima',
    'Obteve 100% em uma avaliacao.',
    'excelencia',
    150,
    '{"type": "exam_score", "percentage": 100}'
  ),
  (
    'a00000b0-0000-0000-0001-000000000005',
    'Jornada Completa',
    'Completou toda a trilha de aprendizado.',
    'conclusao',
    500,
    '{"type": "path_completed"}'
  ),
  (
    'a00000b0-0000-0000-0001-000000000006',
    'Economizador',
    'Aprendeu sobre todos os equipamentos domesticos.',
    'especialista',
    75,
    '{"type": "module_completed", "module_id": "c0000000-0000-0000-0001-000000000003"}'
  ),
  (
    'a00000b0-0000-0000-0001-000000000007',
    'Energia Limpa',
    'Completou o modulo de Opcoes Sustentaveis.',
    'sustentabilidade',
    100,
    '{"type": "module_completed", "module_id": "c0000000-0000-0000-0001-000000000004"}'
  ),
  (
    'a00000b0-0000-0000-0001-000000000008',
    'Maratonista',
    'Estudou por mais de 5 horas na plataforma.',
    'dedicacao',
    75,
    '{"type": "time_spent", "minutes": 300}'
  );

-- ═══════════════════════════════════════════════════════════════════════════
-- HELPERS (Materiais de Apoio)
-- ═══════════════════════════════════════════════════════════════════════════

INSERT INTO pedagogy.helpers (id, title, description, category, tags, grade_level, content_html)
VALUES
  (
    'a00000c0-0000-0000-0001-000000000001',
    'Tabela de Potencia de Eletrodomesticos',
    'Consulte a potencia media dos principais eletrodomesticos.',
    'tabelas',
    ARRAY['potencia', 'watts', 'eletrodomesticos', 'consumo'],
    '8',
    '<table class="table-power"><tr><th>Aparelho</th><th>Potencia (W)</th></tr><tr><td>Chuveiro</td><td>3500-7500</td></tr><tr><td>Geladeira</td><td>100-200</td></tr><tr><td>Ar Condicionado</td><td>900-1400</td></tr><tr><td>TV LED 40"</td><td>60-120</td></tr><tr><td>Lampada LED</td><td>7-15</td></tr><tr><td>Micro-ondas</td><td>800-1500</td></tr><tr><td>Maquina de Lavar</td><td>500-800</td></tr></table>'
  ),
  (
    'a00000c0-0000-0000-0001-000000000002',
    'Glossario de Energia',
    'Termos importantes sobre energia eletrica e eficiencia.',
    'glossario',
    ARRAY['glossario', 'termos', 'definicoes'],
    '8',
    '<dl><dt>kWh (quilowatt-hora)</dt><dd>Unidade de medida de consumo de energia eletrica.</dd><dt>ENCE</dt><dd>Etiqueta Nacional de Conservacao de Energia - indica a eficiencia do produto.</dd><dt>Selo Procel</dt><dd>Selo que destaca os produtos mais eficientes do mercado.</dd><dt>Bandeira Tarifaria</dt><dd>Sistema que indica o custo de geracao de energia em determinado periodo.</dd></dl>'
  ),
  (
    'a00000c0-0000-0000-0001-000000000003',
    'Dicas de Economia de Energia',
    '10 dicas praticas para economizar energia em casa.',
    'dicas',
    ARRAY['economia', 'dicas', 'praticas'],
    '8',
    '<ol><li>Troque lampadas incandescentes por LED</li><li>Desligue aparelhos da tomada quando nao usar</li><li>Use a maquina de lavar com capacidade maxima</li><li>Mantenha a geladeira longe do fogao</li><li>Prefira banhos de ate 5 minutos</li><li>Use a posicao verao no chuveiro quando possivel</li><li>Aproveite a luz natural durante o dia</li><li>Limpe os filtros do ar condicionado regularmente</li><li>Desligue as luzes ao sair dos ambientes</li><li>Escolha eletrodomesticos com Selo Procel A</li></ol>'
  ),
  (
    'a00000c0-0000-0000-0001-000000000004',
    'Formulas Importantes',
    'Formulas essenciais para calculos de energia.',
    'formulas',
    ARRAY['formulas', 'calculos', 'matematica'],
    '8',
    '<div class="formulas"><h4>Consumo em kWh</h4><code>kWh = (Potencia em W × Tempo em h) / 1000</code><h4>Custo mensal</h4><code>Custo = kWh × Tarifa (R$/kWh)</code><h4>Payback</h4><code>Payback (meses) = Investimento / Economia mensal</code><h4>Eficiencia</h4><code>Eficiencia = Energia util / Energia consumida × 100%</code></div>'
  );
