// Dados mockados das notas
const notasData = {
    mediaGeral: 16.33,
    melhorDisciplina: {
        nome: 'TLP',
        nota: 16.5
    },
    totalDisciplinas: 3,
    disciplinas: [
        {
            nome: 'TLP',
            icon: 'uil-desktop',
            nota1: 15,
            nota2: 18,
            media: 16.5,
            status: 'approved'
        },
        {
            nome: 'TREI',
            icon: 'uil-circuit',
            nota1: 18,
            nota2: 15,
            media: 16.5,
            status: 'approved'
        },
        {
            nome: 'SEAC',
            icon: 'uil-server-network',
            nota1: 18,
            nota2: 14,
            media: 16,
            status: 'approved'
        }
    ]
};

// Inicializar a página de notas
function initNotas() {
    atualizarCards();
    atualizarTabela();
    setupFiltros();
}

// Configurar filtros (IDs: periodoFiltro = disciplina, statusFiltro = status)
function setupFiltros() {
    const periodoFiltro = document.getElementById('periodoFiltro');
    const statusFiltro = document.getElementById('statusFiltro');

    if (periodoFiltro) periodoFiltro.addEventListener('change', filtrarDisciplinas);
    if (statusFiltro) statusFiltro.addEventListener('change', filtrarDisciplinas);
}

// Filtrar notas baseado nos seletores
function filtrarNotas() {
    const disciplinaSelecionada = document.getElementById('disciplinaFiltro').value;
    const statusSelecionado = document.getElementById('statusFiltro').value;
    
    const notasFiltradas = notasData.disciplinas.filter(disciplina => {
        const matchDisciplina = disciplinaSelecionada === 'todos' || disciplina.nome === disciplinaSelecionada;
        const matchStatus = statusSelecionado === 'todos' || disciplina.status === statusSelecionado;
        return matchDisciplina && matchStatus;
    });

    atualizarTabelaFiltrada(notasFiltradas);
}

// Atualizar tabela com notas filtradas
function atualizarTabelaFiltrada(notas) {
    const tbody = document.querySelector('.grades-table tbody');
    tbody.innerHTML = '';

    if (notas.length === 0) {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td colspan="5" style="text-align: center;">Nenhuma nota encontrada com os filtros selecionados.</td>
        `;
        tbody.appendChild(tr);
        return;
    }

    notas.forEach(disciplina => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><i class="uil ${disciplina.icon}"></i> ${disciplina.nome}</td>
            <td>${disciplina.nota1}</td>
            <td>${disciplina.nota2}</td>
            <td><strong>${disciplina.media}</strong></td>
            <td><span class="status-badge ${disciplina.status}">${formatarStatus(disciplina.status)}</span></td>
        `;
        tbody.appendChild(tr);
    });
}

// Formatar status para exibição
function formatarStatus(status) {
    const statusMap = {
        'approved': 'Aprovado',
        'pending': 'Pendente',
        'failed': 'Reprovado'
    };
    return statusMap[status] || status;
}

// Atualizar os cards de resumo
function atualizarCards() {
    document.querySelector('.grade-average').textContent = notasData.mediaGeral;
    document.querySelector('.card:nth-child(2) p').textContent = 
        `${notasData.melhorDisciplina.nome} (${notasData.melhorDisciplina.nota})`;
    document.querySelector('.card:nth-child(3) p').textContent = 
        `${notasData.totalDisciplinas} Disciplinas`;
}

// Atualizar a tabela de notas
function atualizarTabela() {
    atualizarTabelaFiltrada(notasData.disciplinas);
}

// Calcular média de uma disciplina
function calcularMedia(nota1, nota2) {
    return ((nota1 + nota2) / 2).toFixed(1);
}

// Determinar status baseado na média
function determinarStatus(media) {
    if (media >= 14) return 'approved';
    if (media >= 10) return 'pending';
    return 'failed';
}

// Atualizar nota de uma disciplina
function atualizarNota(disciplina, periodo, novaNota) {
    const disc = notasData.disciplinas.find(d => d.nome === disciplina);
    if (!disc) return;

    if (periodo === 1) disc.nota1 = novaNota;
    if (periodo === 2) disc.nota2 = novaNota;

    disc.media = calcularMedia(disc.nota1, disc.nota2);
    disc.status = determinarStatus(disc.media);

    // Recalcular média geral
    const medias = notasData.disciplinas.map(d => d.media);
    notasData.mediaGeral = (medias.reduce((a, b) => a + b, 0) / medias.length).toFixed(2);

    // Encontrar melhor disciplina
    const melhorMedia = Math.max(...medias);
    notasData.melhorDisciplina = {
        nome: notasData.disciplinas.find(d => d.media === melhorMedia).nome,
        nota: melhorMedia
    };

    // Atualizar interface
    atualizarCards();
    atualizarTabela();
}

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
    
    themeIcon.className = 'uil uil-sun';
    themeText.textContent = theme === 'light' ? 'Tema Escuro' : 'Tema Claro';
}

// Inicialização da página
document.addEventListener('DOMContentLoaded', () => {
    // Verificar autenticação
    const user = checkAuth();
    if (!user) return;

    // Configurar tema
    setupTheme();

    // Carregar dados iniciais
    carregarDados();

    // Configurar filtros e ações
    setupFiltros();
    setupAcoes();
});

// Dados mockados para teste
const mockDisciplinas = [
    { nome: 'TLP', mac: 18, npp: 16, npg: 17, media: 17, status: 'approved' },
    { nome: 'TREI', mac: 15, npp: 14, npg: 16, media: 15, status: 'approved' },
    { nome: 'SEAC', mac: null, npp: null, npg: null, media: null, status: 'pending' },
];

// Disciplinas ocultas pelo botão de ação (toggle)
let disciplinasOcultas = new Set();

// Filtrar disciplinas por disciplina, status e ocultas
function filtrarDisciplinas() {
    const periodoFiltroEl = document.getElementById('periodoFiltro');
    const statusFiltroEl = document.getElementById('statusFiltro');
    const disciplinaSelecionada = periodoFiltroEl ? periodoFiltroEl.value : 'todos';
    const statusSelecionado = statusFiltroEl ? statusFiltroEl.value : 'todos';

    const disciplinasFiltradas = mockDisciplinas.filter(disciplina => {
        const matchDisciplina = disciplinaSelecionada === 'todos' || disciplina.nome === disciplinaSelecionada;
        const matchStatus = statusSelecionado === 'todos' || disciplina.status === statusSelecionado;
        const naoOculta = !disciplinasOcultas.has(disciplina.nome);
        return matchDisciplina && matchStatus && naoOculta;
    });

    atualizarTabelaDisciplinas(disciplinasFiltradas);
    atualizarBarraOcultas();
}

// Atualizar tabela de disciplinas
function atualizarTabelaDisciplinas(disciplinas) {
    const tbody = document.querySelector('.grades-table tbody');
    if (!tbody) return;
    tbody.innerHTML = '';

    if (disciplinas.length === 0) {
        const tr = document.createElement('tr');
        tr.innerHTML = '<td colspan="7" class="nenhum-resultado">Nenhuma disciplina encontrada com os filtros selecionados.</td>';
        tbody.appendChild(tr);
        return;
    }

    disciplinas.forEach(disciplina => {
        const tr = document.createElement('tr');
        const mediaStr = disciplina.media != null ? String(disciplina.media) : '-';
        tr.innerHTML = `
            <td>${disciplina.nome}</td>
            <td>${disciplina.mac != null ? disciplina.mac : '-'}</td>
            <td>${disciplina.npp != null ? disciplina.npp : '-'}</td>
            <td>${disciplina.npg != null ? disciplina.npg : '-'}</td>
            <td><strong>${mediaStr}</strong></td>
            <td><span class="status-badge ${disciplina.status}">${traduzirStatus(disciplina.status)}</span></td>
            <td>
                <button class="details-btn toggle-visibilidade-btn" title="Ocultar disciplina" data-disciplina="${disciplina.nome}">
                    <i class="uil uil-eye"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Configurar ações: botão de ação = toggle ocultar/mostrar disciplina
function setupAcoes() {
    document.addEventListener('click', (e) => {
        const toggleBtn = e.target.closest('.toggle-visibilidade-btn');
        if (toggleBtn) {
            const disciplina = toggleBtn.getAttribute('data-disciplina');
            if (disciplina) {
                if (disciplinasOcultas.has(disciplina)) {
                    disciplinasOcultas.delete(disciplina);
                } else {
                    disciplinasOcultas.add(disciplina);
                }
                filtrarDisciplinas();
            }
            return;
        }

        const mostrarBtn = e.target.closest('.mostrar-disciplina-btn');
        if (mostrarBtn) {
            const disciplina = mostrarBtn.getAttribute('data-disciplina');
            if (disciplina) {
                disciplinasOcultas.delete(disciplina);
                filtrarDisciplinas();
            }
            return;
        }

        const firstCell = e.target.closest('.grades-table tbody td:first-child');
        if (firstCell && !e.target.closest('button')) {
            const disciplina = firstCell.textContent.trim();
            if (disciplina && mockDisciplinas.some(d => d.nome === disciplina)) {
                mostrarDetalhes(disciplina);
            }
        }
    });
}

// Atualizar barra de disciplinas ocultas (botão "Mostrar" para reaparecer)
function atualizarBarraOcultas() {
    const bar = document.getElementById('disciplinasOcultasBar');
    if (!bar) return;

    if (disciplinasOcultas.size === 0) {
        bar.style.display = 'none';
        bar.innerHTML = '';
        return;
    }

    bar.style.display = 'flex';
    bar.innerHTML = `
        <span class="ocultas-label">Disciplinas ocultas:</span>
        <div class="ocultas-chips">
            ${Array.from(disciplinasOcultas).map(nome => `
                <button type="button" class="mostrar-disciplina-btn" data-disciplina="${nome}" title="Mostrar na tabela">
                    ${nome} <i class="uil uil-eye"></i>
                </button>
            `).join('')}
        </div>
    `;
}

// Mostrar detalhes da disciplina
function mostrarDetalhes(disciplina) {
    const disciplinaData = mockDisciplinas.find(d => d.nome === disciplina);
    if (!disciplinaData) return;

    // Criar modal
    const modalOverlay = document.createElement('div');
    modalOverlay.className = 'modal-overlay';
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    
    modal.innerHTML = `
        <div class="modal-header">
            <h3>Detalhes da Disciplina: ${disciplina}</h3>
            <button class="close-btn">
                <i class="uil uil-times"></i>
            </button>
        </div>
        <div class="modal-body">
            <div class="detalhes-grid">
                <div class="detalhe-item">
                    <span class="label">MAC (Média de Avaliação Contínua)</span>
                    <span class="valor">${disciplinaData.mac || '-'}</span>
                </div>
                <div class="detalhe-item">
                    <span class="label">NPP (Nota Prova do Professor)</span>
                    <span class="valor">${disciplinaData.npp || '-'}</span>
                </div>
                <div class="detalhe-item">
                    <span class="label">NPG (Nota Prova Geral)</span>
                    <span class="valor">${disciplinaData.npg || '-'}</span>
                </div>
                <div class="detalhe-item">
                    <span class="label">Média Final</span>
                    <span class="valor">${disciplinaData.media || '-'}</span>
                </div>
                <div class="detalhe-item">
                    <span class="label">Status</span>
                    <span class="status-badge ${disciplinaData.status}">${traduzirStatus(disciplinaData.status)}</span>
                </div>
            </div>
        </div>
    `;

    modalOverlay.appendChild(modal);
    document.body.appendChild(modalOverlay);

    // Configurar fechamento do modal
    const closeBtn = modal.querySelector('.close-btn');
    closeBtn.addEventListener('click', () => {
        modalOverlay.classList.add('fadeOut');
        setTimeout(() => modalOverlay.remove(), 300);
    });

    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) {
            modalOverlay.classList.add('fadeOut');
            setTimeout(() => modalOverlay.remove(), 300);
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            modalOverlay.classList.add('fadeOut');
            setTimeout(() => modalOverlay.remove(), 300);
        }
    });
}

// Carregar dados iniciais
function carregarDados() {
    atualizarTabelaDisciplinas(mockDisciplinas);
    atualizarEstatisticas();
}

// Atualizar estatísticas
function atualizarEstatisticas() {
    const totalDisciplinas = mockDisciplinas.length;
    const aprovadas = mockDisciplinas.filter(d => d.status === 'approved').length;
    const pendentes = mockDisciplinas.filter(d => d.status === 'pending').length;
    
    const mediaGeral = mockDisciplinas
        .filter(d => d.media !== null)
        .reduce((acc, curr) => acc + curr.media, 0) / (totalDisciplinas - pendentes);

    document.querySelector('.grade-average').textContent = mediaGeral.toFixed(1);
    document.querySelectorAll('.grade-average')[1].textContent = `${aprovadas}/${totalDisciplinas}`;
    document.querySelectorAll('.grade-average')[2].textContent = pendentes;
}

// Função auxiliar para traduzir status
function traduzirStatus(status) {
    const traducoes = {
        'approved': 'Aprovado',
        'pending': 'Pendente',
        'failed': 'Reprovado'
    };
    return traducoes[status] || status;
} 