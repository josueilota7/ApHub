document.addEventListener('DOMContentLoaded', () => {
    // Verificar autenticação
    const user = checkAuth();
    if (!user) return;

    // Configurar tema
    setupTheme();

    // Carregar dados da turma
    loadTurmaData();

    // Carregar alunos
    carregarAlunos();

    // Configurar handlers
    setupNotasHandlers();
    setupAcoes();

    // Configurar filtro de período
    document.getElementById('periodoFiltro').addEventListener('change', carregarAlunos);
});

// Dados mockados dos alunos
const mockAlunos = [
    { numero: 1, nome: "António Manuel Domingos", notas: { pp: 15.5, pt: 14.0 }, comentarios: [] },
    { numero: 2, nome: "Marta Francisco João", notas: { pp: 16.0, pt: 17.0 }, comentarios: [] },
    { numero: 3, nome: "João Pedro Sebastião", notas: { pp: 14.5, pt: 15.0 }, comentarios: [] },
    { numero: 4, nome: "Isabel Cristina Silva", notas: { pp: 17.0, pt: 16.5 }, comentarios: [] },
    { numero: 5, nome: "Paulo Ricardo Santos", notas: { pp: 13.0, pt: 14.0 }, comentarios: [] },
    { numero: 6, nome: "Maria Teresa Neto", notas: { pp: 15.0, pt: 15.5 }, comentarios: [] },
    { numero: 7, nome: "Carlos Alberto Miguel", notas: { pp: 16.5, pt: 16.0 }, comentarios: [] },
    { numero: 8, nome: "Ana Paula Francisco", notas: { pp: 14.0, pt: 15.0 }, comentarios: [] },
    { numero: 9, nome: "Pedro Miguel Costa", notas: { pp: 15.5, pt: 15.0 }, comentarios: [] },
    { numero: 10, nome: "Sofia Alexandra Dias", notas: { pp: 16.0, pt: 16.5 }, comentarios: [] },
];

function setupTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const currentTheme = localStorage.getItem('theme') || 'light';
    document.body.setAttribute('data-theme', currentTheme);
    updateThemeButton(currentTheme);

    themeToggle.addEventListener('click', () => {
        const theme = document.body.getAttribute('data-theme');
        const newTheme = theme === 'light' ? 'dark' : 'light';
        document.body.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeButton(newTheme);
    });
}

function updateThemeButton(theme) {
    const button = document.getElementById('themeToggle');
    const icon = button.querySelector('i');
    const text = button.querySelector('span');

    if (theme === 'light') {
        icon.className = 'uil uil-moon';
        text.textContent = 'Tema Escuro';
    } else {
        icon.className = 'uil uil-sun';
        text.textContent = 'Tema Claro';
    }
}

function setupNotasHandlers() {
    // Usar delegação de eventos para funcionar com linhas carregadas dinamicamente
    const notasTable = document.querySelector('.notas-table');
    if (notasTable) {
        notasTable.addEventListener('input', (e) => {
            if (!e.target.classList.contains('nota-input')) return;
            const input = e.target;
            let valor = parseFloat(input.value);

            // Validar limites
            if (!isNaN(valor) && valor < 0) input.value = 0;
            if (!isNaN(valor) && valor > 20) input.value = 20;
            valor = parseFloat(input.value);

            const row = input.closest('tr');
            if (row) {
                updateStatus(row, valor);
                calcularEstatisticas();
            }
        });
    }

    // Manipular botão de salvar
    const salvarBtn = document.getElementById('salvarNotas');
    if (salvarBtn) salvarBtn.addEventListener('click', salvarNotas);

    // Manipular filtro de período
    const periodoFiltro = document.getElementById('periodoFiltro');
    if (periodoFiltro) {
        periodoFiltro.addEventListener('change', () => {
            carregarNotasPeriodo(periodoFiltro.value);
        });
    }
}

function updateStatus(row, nota) {
    const statusCell = row.querySelector('.status-badge');
    if (!statusCell) return;
    statusCell.className = 'status-badge';

    if (isNaN(nota) || nota === '' || nota == null) {
        statusCell.textContent = '—';
        return;
    }
    if (nota >= 14) {
        statusCell.classList.add('approved');
        statusCell.textContent = 'Aprovado';
    } else if (nota >= 10) {
        statusCell.classList.add('pending');
        statusCell.textContent = 'Recuperação';
    } else {
        statusCell.classList.add('failed');
        statusCell.textContent = 'Reprovado';
    }
}

function calcularEstatisticas() {
    const valores = Array.from(document.querySelectorAll('.nota-input')).map(input => parseFloat(input.value));
    const notas = valores.filter(n => !isNaN(n) && n >= 0 && n <= 20);
    const total = valores.length;

    const mediaEl = document.querySelector('.notas-resumo .resumo-card:nth-child(1) .valor');
    const aprovadosEl = document.querySelector('.notas-resumo .resumo-card:nth-child(2) .valor');
    const maiorEl = document.querySelector('.notas-resumo .resumo-card:nth-child(3) .valor');
    const menorEl = document.querySelector('.notas-resumo .resumo-card:nth-child(4) .valor');

    if (!mediaEl || !aprovadosEl || !maiorEl || !menorEl) return;

    if (notas.length === 0) {
        mediaEl.textContent = '—';
        aprovadosEl.textContent = `0/${total}`;
        maiorEl.textContent = '—';
        menorEl.textContent = '—';
        return;
    }

    const media = notas.reduce((acc, nota) => acc + nota, 0) / notas.length;
    const aprovados = notas.filter(nota => nota >= 10).length;
    const maiorNota = Math.max(...notas);
    const menorNota = Math.min(...notas);

    mediaEl.textContent = media.toFixed(1);
    aprovadosEl.textContent = `${aprovados}/${total}`;
    maiorEl.textContent = maiorNota.toFixed(1);
    menorEl.textContent = menorNota.toFixed(1);
}

function salvarNotas() {
    const periodo = document.getElementById('periodoFiltro').value;
    const turmaData = getTurmaData();
    const rows = document.querySelectorAll('tbody tr');
    
    rows.forEach(row => {
        const numero = parseInt(row.querySelector('td:nth-child(1)').textContent);
        const nota = parseFloat(row.querySelector('.nota-input').value);
        
        // Atualizar nota do aluno no período atual
        const aluno = turmaData.find(a => a.numero === numero);
        if (aluno) {
            aluno.notas[periodo] = nota;
        }
    });

    // Salvar dados atualizados
    localStorage.setItem('turmaData', JSON.stringify(turmaData));
    
    // Mostrar feedback
    const saveBtn = document.getElementById('salvarNotas');
    const originalText = saveBtn.innerHTML;
    
    saveBtn.innerHTML = '<i class="uil uil-check"></i> Salvo!';
    saveBtn.style.backgroundColor = '#2ed573';
    
    setTimeout(() => {
        saveBtn.innerHTML = originalText;
        saveBtn.style.backgroundColor = '';
    }, 2000);
}

function loadTurmaData() {
    // Verificar se já existem dados salvos
    let turmaData = getTurmaData();
    
    // Se não existirem dados, inicializar com dados mockados
    if (!turmaData) {
        localStorage.setItem('turmaData', JSON.stringify(mockAlunos));
        turmaData = mockAlunos;
    }

    // Carregar notas do período atual
    const periodoAtual = document.getElementById('periodoFiltro').value;
    carregarNotasPeriodo(periodoAtual);
}

function getTurmaData() {
    const data = localStorage.getItem('turmaData');
    return data ? JSON.parse(data) : null;
}

function carregarNotasPeriodo(periodo) {
    const turmaData = getTurmaData();
    const tbody = document.querySelector('tbody');
    tbody.innerHTML = '';

    turmaData.forEach(aluno => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${aluno.numero}</td>
            <td>${aluno.nome}</td>
            <td>
                <input type="number" min="0" max="20" step="0.5" value="${aluno.notas[periodo] || 0}" class="nota-input">
            </td>
            <td><span class="status-badge">Calculando...</span></td>
            <td>
                <button class="action-btn" title="Histórico" onclick="mostrarHistorico(${aluno.numero})">
                    <i class="uil uil-history"></i>
                </button>
                <button class="action-btn" title="Comentário">
                    <i class="uil uil-comment-dots"></i>
                </button>
            </td>
        `;

        tbody.appendChild(row);
        updateStatus(row, aluno.notas[periodo] || 0);
    });

    calcularEstatisticas();
}

function setupAcoes() {
    // Configurar ações dos botões de histórico e comentário
    document.addEventListener('click', (e) => {
        const target = e.target.closest('.action-btn');
        if (!target) return;

        const row = target.closest('tr');
        const numeroAluno = parseInt(row.querySelector('td:first-child').textContent);

        if (target.title === 'Histórico') {
            mostrarHistorico(numeroAluno);
        } else if (target.title === 'Comentário') {
            mostrarComentarios(numeroAluno);
        }
    });
}

function mostrarHistorico(numeroAluno) {
    const aluno = mockAlunos.find(a => a.numero === numeroAluno);
    if (!aluno) return;

    const historicoHTML = `
        <div class="modal-header">
            <h3>Histórico de Notas - ${aluno.nome}</h3>
        </div>
        <div class="modal-body">
            <div class="notas-historico">
                <div class="nota-item">
                    <strong>PP (Prova do Professor):</strong>
                    <span class="nota-valor ${aluno.notas.pp >= 10 ? 'approved' : 'failed'}">
                        ${aluno.notas.pp.toFixed(1)}
                    </span>
                </div>
                <div class="nota-item">
                    <strong>PT (Prova Trimestral):</strong>
                    <span class="nota-valor ${aluno.notas.pt >= 10 ? 'approved' : 'failed'}">
                        ${aluno.notas.pt.toFixed(1)}
                    </span>
                </div>
                <div class="nota-item media">
                    <strong>Média Final:</strong>
                    <span class="nota-valor ${((aluno.notas.pp + aluno.notas.pt) / 2) >= 10 ? 'approved' : 'failed'}">
                        ${((aluno.notas.pp + aluno.notas.pt) / 2).toFixed(1)}
                    </span>
                </div>
            </div>
        </div>
    `;

    mostrarModal(historicoHTML);
}

function mostrarComentarios(numeroAluno) {
    const aluno = mockAlunos.find(a => a.numero === numeroAluno);
    if (!aluno) return;

    if (!aluno.comentarios) {
        aluno.comentarios = [];
    }

    const comentariosHTML = `
        <div class="modal-header">
            <h3>Comentários - ${aluno.nome}</h3>
        </div>
        <div class="modal-body">
            <div class="comentarios-lista">
                ${aluno.comentarios.length > 0 ? 
                    aluno.comentarios.map((comentario, index) => `
                        <div class="comentario-item">
                            <div class="comentario-header">
                                <span class="comentario-numero">#${index + 1}</span>
                                <button class="delete-btn" onclick="excluirComentario(${numeroAluno}, ${index})">
                                    <i class="uil uil-trash-alt"></i>
                                </button>
                            </div>
                            <div class="comentario-texto">${comentario}</div>
                        </div>
                    `).join('') : 
                    '<p class="sem-comentarios">Nenhum comentário registrado.</p>'
                }
            </div>
            <div class="novo-comentario">
                <textarea id="novoComentario" placeholder="Digite um novo comentário..." rows="3"></textarea>
                <button onclick="adicionarComentario(${numeroAluno})">
                    <i class="uil uil-comment-plus"></i>
                    Adicionar Comentário
                </button>
            </div>
        </div>
    `;

    mostrarModal(comentariosHTML);
}

function adicionarComentario(numeroAluno) {
    const comentarioInput = document.getElementById('novoComentario');
    const comentario = comentarioInput.value.trim();
    
    if (!comentario) {
        alert('Por favor, digite um comentário.');
        return;
    }

    const aluno = mockAlunos.find(a => a.numero === numeroAluno);
    if (aluno) {
        if (!aluno.comentarios) {
            aluno.comentarios = [];
        }
        
        // Adicionar data ao comentário
        const dataAtual = new Date().toLocaleDateString('pt-BR');
        const comentarioCompleto = `[${dataAtual}] ${comentario}`;
        
        aluno.comentarios.push(comentarioCompleto);
        
        // Atualizar localStorage
        localStorage.setItem('mockAlunos', JSON.stringify(mockAlunos));
        
        // Atualizar modal
        mostrarComentarios(numeroAluno);
    }
}

function excluirComentario(numeroAluno, indexComentario) {
    if (!confirm('Tem certeza que deseja excluir este comentário?')) {
        return;
    }

    const aluno = mockAlunos.find(a => a.numero === numeroAluno);
    if (aluno && aluno.comentarios) {
        aluno.comentarios.splice(indexComentario, 1);
        
        // Atualizar localStorage
        localStorage.setItem('mockAlunos', JSON.stringify(mockAlunos));
        
        // Atualizar modal
        mostrarComentarios(numeroAluno);
    }
}

function mostrarModal(content) {
    // Remover modal existente se houver
    const modalExistente = document.querySelector('.modal-overlay');
    if (modalExistente) modalExistente.remove();

    // Criar e adicionar novo modal
    const modalHTML = `
        <div class="modal-overlay">
            <div class="modal">
                ${content}
                <button class="fechar-modal" onclick="fecharModal()">
                    <i class="uil uil-times"></i>
                </button>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function fecharModal() {
    const modal = document.querySelector('.modal-overlay');
    if (modal) modal.remove();
}

function carregarAlunos() {
    const tbody = document.querySelector('.notas-table tbody');
    tbody.innerHTML = ''; // Limpar tabela existente

    mockAlunos.forEach(aluno => {
        const tr = document.createElement('tr');
        const notaAtual = aluno.notas[document.getElementById('periodoFiltro').value === '1' ? 'pp' : 'pt'];
        
        tr.innerHTML = `
            <td>${aluno.numero}</td>
            <td>${aluno.nome}</td>
            <td>
                <input type="number" min="0" max="20" step="0.5" value="${notaAtual}" class="nota-input">
            </td>
            <td><span class="status-badge">—</span></td>
            <td>
                <button class="action-btn" title="Histórico" onclick="mostrarHistorico(${aluno.numero})">
                    <i class="uil uil-history"></i>
                </button>
                <button class="action-btn" title="Comentário" onclick="mostrarComentarios(${aluno.numero})">
                    <i class="uil uil-comment-dots"></i>
                </button>
            </td>
        `;

        tbody.appendChild(tr);
        updateStatus(tr, notaAtual);
    });

    calcularEstatisticas();
} 