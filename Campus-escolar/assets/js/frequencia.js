document.addEventListener('DOMContentLoaded', () => {
    // Verificar autenticação
    const user = checkAuth();
    if (!user) {
        window.location.href = '../index.html';
        return;
    }

    // Configurar tema
    setupTheme();

    // Carregar dados da turma
    loadTurmaData();

    // Carregar alunos
    carregarAlunos();

    // Configurar handlers
    setupFrequenciaHandlers();

    // Definir data atual no input
    const dataAula = document.getElementById('dataAula');
    const hoje = new Date().toISOString().split('T')[0];
    dataAula.value = hoje;
    dataAula.max = hoje;

    // Adicionar listener para mudança de data
    dataAula.addEventListener('change', () => {
        loadTurmaData();
        calcularEstatisticas();
    });
});

// Dados mockados dos alunos
const mockAlunos = [
    { numero: 1, nome: "António Manuel Domingos" },
    { numero: 2, nome: "Marta Francisco João" },
    { numero: 3, nome: "João Pedro Sebastião" },
    { numero: 4, nome: "Isabel Cristina Silva" },
    { numero: 5, nome: "Paulo Ricardo Santos" },
    { numero: 6, nome: "Maria Teresa Neto" },
    { numero: 7, nome: "Carlos Alberto Miguel" },
    { numero: 8, nome: "Ana Paula Francisco" },
    { numero: 9, nome: "Pedro Miguel Costa" },
    { numero: 10, nome: "Sofia Alexandra Dias" },
];

// Configurar tema
function setupTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = themeToggle.querySelector('i');
    const themeText = themeToggle.querySelector('span');
    const currentTheme = localStorage.getItem('theme') || 'light';
    
    document.body.setAttribute('data-theme', currentTheme);
    updateThemeButton(currentTheme);

    themeToggle.addEventListener('click', () => {
        const currentTheme = document.body.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        document.body.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeButton(newTheme);
    });
}

// Atualizar botão de tema
function updateThemeButton(theme) {
    const themeIcon = document.getElementById('themeToggle').querySelector('i');
    const themeText = document.getElementById('themeToggle').querySelector('span');
    
    themeIcon.className = theme === 'light' ? 'uil uil-moon' : 'uil uil-sun';
    themeText.textContent = theme === 'light' ? 'Tema Escuro' : 'Tema Claro';
}

// Configurar handlers de frequência
function setupFrequenciaHandlers() {
    const salvarBtn = document.getElementById('salvarFrequencia');
    salvarBtn.addEventListener('click', salvarFrequencia);

    // Toggles de presença
    document.addEventListener('change', (e) => {
        if (e.target.classList.contains('presenca-input')) {
            calcularEstatisticas();
        }
    });

    // Guardar observação no histórico ao sair do campo (blur)
    document.addEventListener('blur', (e) => {
        if (e.target.classList.contains('observacao-input')) {
            guardarObservacaoDaLinha(e.target);
        }
    }, true);

    // Botões de histórico
    document.addEventListener('click', (e) => {
        if (e.target.closest('.action-btn')) {
            const row = e.target.closest('tr');
            const numeroAluno = row.querySelector('td:first-child').textContent.trim();
            const nomeAluno = row.querySelector('td:nth-child(2)').textContent.trim();
            mostrarHistorico(numeroAluno, nomeAluno);
        }
    });
}

// Guarda a observação da linha no histórico (data atual) sem precisar clicar em Salvar
function guardarObservacaoDaLinha(observacaoInput) {
    const row = observacaoInput.closest('tr');
    if (!row) return;
    const numeroAluno = row.querySelector('td:first-child').textContent.trim();
    const observacao = observacaoInput.value.trim();
    const dataAula = document.getElementById('dataAula').value;
    if (!dataAula) return;

    const turmaFrequencia = getTurmaFrequencia();
    let frequenciaDoDia = turmaFrequencia[dataAula];

    if (!frequenciaDoDia) {
        frequenciaDoDia = mockAlunos.map(aluno => {
            const tr = getRowPorNumeroAluno(aluno.numero);
            const obsInput = tr ? tr.querySelector('.observacao-input') : null;
            return {
                numero: aluno.numero.toString(),
                nome: aluno.nome,
                presente: tr ? tr.querySelector('.presenca-input').checked : true,
                observacao: obsInput ? obsInput.value.trim() : ''
            };
        });
    } else {
        const alunoFreq = frequenciaDoDia.find(f => f.numero === numeroAluno);
        if (alunoFreq) alunoFreq.observacao = observacao;
    }

    turmaFrequencia[dataAula] = frequenciaDoDia;
    localStorage.setItem('turmaFrequencia', JSON.stringify(turmaFrequencia));
}

function getRowPorNumeroAluno(numero) {
    const tbody = document.querySelector('.frequencia-table tbody');
    if (!tbody) return null;
    const rows = tbody.querySelectorAll('tr');
    return Array.from(rows).find(tr => tr.querySelector('td:first-child').textContent.trim() === String(numero)) || null;
}

// Calcular estatísticas de presença
function calcularEstatisticas() {
    const presencaInputs = document.querySelectorAll('.presenca-input');
    const totalAlunos = presencaInputs.length;
    const presentes = Array.from(presencaInputs).filter(input => input.checked).length;
    const ausentes = totalAlunos - presentes;
    const percentualPresenca = ((presentes / totalAlunos) * 100).toFixed(0);

    // Atualizar cards de resumo
    document.querySelector('.resumo-card:nth-child(1) .valor').textContent = totalAlunos;
    document.querySelector('.resumo-card:nth-child(2) .valor').textContent = presentes;
    document.querySelector('.resumo-card:nth-child(3) .valor').textContent = ausentes;
    document.querySelector('.resumo-card:nth-child(4) .valor').textContent = `${percentualPresenca}%`;
}

// Salvar frequência
function salvarFrequencia() {
    const data = document.getElementById('dataAula').value;
    const frequenciaData = [];

    mockAlunos.forEach(aluno => {
        const row = getRowPorNumeroAluno(aluno.numero);
        if (row) {
            const presente = row.querySelector('.presenca-input').checked;
            const observacao = (row.querySelector('.observacao-input') && row.querySelector('.observacao-input').value) ? row.querySelector('.observacao-input').value.trim() : '';
            frequenciaData.push({
                numero: aluno.numero.toString(),
                nome: aluno.nome,
                presente,
                observacao
            });
        }
    });

    const turmaFrequencia = getTurmaFrequencia();
    turmaFrequencia[data] = frequenciaData;
    localStorage.setItem('turmaFrequencia', JSON.stringify(turmaFrequencia));

    // Feedback visual
    const saveBtn = document.getElementById('salvarFrequencia');
    const originalText = saveBtn.innerHTML;
    saveBtn.innerHTML = '<i class="uil uil-check"></i> Salvo!';
    saveBtn.style.backgroundColor = '#2ed573';

    setTimeout(() => {
        saveBtn.innerHTML = originalText;
        saveBtn.style.backgroundColor = '';
    }, 2000);
}

// Obter dados de frequência
function getTurmaFrequencia() {
    const data = localStorage.getItem('turmaFrequencia');
    return data ? JSON.parse(data) : {};
}

// Carregar dados da turma
function loadTurmaData() {
    const turmaFrequencia = getTurmaFrequencia();
    const dataAtual = document.getElementById('dataAula').value;

    if (turmaFrequencia[dataAtual]) {
        const frequenciaData = turmaFrequencia[dataAtual];

        mockAlunos.forEach(aluno => {
            const alunoFrequencia = frequenciaData.find(f => f.numero === aluno.numero.toString());
            const row = getRowPorNumeroAluno(aluno.numero);

            if (row && alunoFrequencia) {
                const presencaInput = row.querySelector('.presenca-input');
                const observacaoInput = row.querySelector('.observacao-input');
                if (presencaInput) presencaInput.checked = alunoFrequencia.presente;
                if (observacaoInput) observacaoInput.value = alunoFrequencia.observacao || '';
            }
        });

        calcularEstatisticas();
    }
}

// Carregar alunos na tabela
function carregarAlunos() {
    const tbody = document.querySelector('tbody');
    tbody.innerHTML = ''; // Limpar tabela existente

    mockAlunos.forEach(aluno => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${aluno.numero}</td>
            <td>${aluno.nome}</td>
            <td>
                <div class="presenca-toggle">
                    <input type="checkbox" id="presenca${aluno.numero}" class="presenca-input" checked>
                    <label for="presenca${aluno.numero}" class="presenca-label">
                        <span class="presente">Presente</span>
                        <span class="ausente">Ausente</span>
                    </label>
                </div>
            </td>
            <td>
                <input type="text" class="observacao-input" placeholder="Adicionar observação...">
            </td>
            <td>
                <button class="action-btn" title="Histórico">
                    <i class="uil uil-history"></i>
                </button>
            </td>
        `;
        
        tbody.appendChild(tr);
    });

    calcularEstatisticas();
}

// Mostrar histórico de frequência
function mostrarHistorico(numeroAluno, nomeAluno) {
    const turmaFrequencia = getTurmaFrequencia();
    let historicoHTML = '';
    
    // Ordenar histórico por data mais recente
    const historico = Object.entries(turmaFrequencia)
        .sort((a, b) => new Date(b[0]) - new Date(a[0]))
        .filter(([data, frequencia]) => {
            const alunoFrequencia = frequencia.find(a => a.numero === numeroAluno);
            return alunoFrequencia !== undefined;
        });

    if (historico.length === 0) {
        historicoHTML = '<p class="sem-registros">Nenhum registro de frequência encontrado para este aluno.</p>';
    } else {
        historicoHTML = '<div class="historico-resumo">';
        
        // Calcular estatísticas
        const totalAulas = historico.length;
        const totalPresencas = historico.filter(([, frequencia]) => 
            frequencia.find(a => a.numero === numeroAluno).presente
        ).length;
        const percentualPresenca = ((totalPresencas / totalAulas) * 100).toFixed(1);

        // Adicionar resumo
        historicoHTML += `
            <div class="historico-stats">
                <div class="stat-item">
                    <span class="stat-label">Total de Aulas</span>
                    <span class="stat-value">${totalAulas}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">Presenças</span>
                    <span class="stat-value">${totalPresencas}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">Percentual</span>
                    <span class="stat-value ${percentualPresenca >= 75 ? 'aprovado' : 'reprovado'}">
                        ${percentualPresenca}%
                    </span>
                </div>
            </div>
            <div class="historico-lista">
        `;

        // Listar todas as frequências
        historico.forEach(([data, frequencia]) => {
            const alunoFrequencia = frequencia.find(a => a.numero === numeroAluno);
            const dataFormatada = new Date(data).toLocaleDateString('pt-BR');
            const status = alunoFrequencia.presente ? 'Presente' : 'Ausente';
            const statusClass = alunoFrequencia.presente ? 'presente' : 'ausente';
            const observacao = alunoFrequencia.observacao || 'Nenhuma observação';
            
            historicoHTML += `
                <div class="historico-item ${statusClass}">
                    <div class="historico-data">
                        <i class="uil uil-calendar-alt"></i>
                        ${dataFormatada}
                    </div>
                    <div class="historico-status">
                        <i class="uil ${alunoFrequencia.presente ? 'uil-check-circle' : 'uil-times-circle'}"></i>
                        ${status}
                    </div>
                    <div class="historico-obs">
                        <i class="uil uil-comment-alt"></i>
                        ${observacao}
                    </div>
                </div>
            `;
        });

        historicoHTML += '</div></div>';
    }

    const modalContent = `
        <div class="modal-header">
            <h3>
                <i class="uil uil-history"></i>
                Histórico de Frequência - ${nomeAluno}
            </h3>
            <button class="fechar-modal" onclick="fecharModal()">
                <i class="uil uil-times"></i>
            </button>
        </div>
        <div class="modal-body">
            ${historicoHTML}
        </div>
    `;

    mostrarModal(modalContent);
}

// Mostrar modal
function mostrarModal(content) {
    // Remover modal existente se houver
    const modalExistente = document.querySelector('.modal-overlay');
    if (modalExistente) modalExistente.remove();

    // Criar e adicionar novo modal
    const modalHTML = `
        <div class="modal-overlay" onclick="fecharModalPorFora(event)">
            <div class="modal">
                ${content}
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Adicionar listener para tecla ESC
    document.addEventListener('keydown', fecharModalPorTecla);
}

// Fechar modal ao clicar fora
function fecharModalPorFora(event) {
    if (event.target.classList.contains('modal-overlay')) {
        fecharModal();
    }
}

// Fechar modal com tecla ESC
function fecharModalPorTecla(event) {
    if (event.key === 'Escape') {
        fecharModal();
    }
}

// Fechar modal
function fecharModal() {
    const modal = document.querySelector('.modal-overlay');
    if (modal) {
        modal.classList.add('fadeOut');
        setTimeout(() => modal.remove(), 300);
        // Remover listener da tecla ESC
        document.removeEventListener('keydown', fecharModalPorTecla);
    }
} 