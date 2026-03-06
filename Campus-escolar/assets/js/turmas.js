document.addEventListener('DOMContentLoaded', () => {
    // Verificar autenticação
    const user = checkAuth();
    if (!user) return;

    // Configurar tema
    setupTheme();

    // Configurar filtros
    setupFiltros();

    // Configurar ações dos botões
    setupAcoes();
});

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

// Configurar filtros
function setupFiltros() {
    const cursoFiltro = document.getElementById('cursoFiltro');
    const classeFiltro = document.getElementById('classeFiltro');

    cursoFiltro.addEventListener('change', filtrarTurmas);
    classeFiltro.addEventListener('change', filtrarTurmas);
}

// Filtrar turmas
function filtrarTurmas() {
    const cursoSelecionado = document.getElementById('cursoFiltro').value;
    const classeSelecionada = document.getElementById('classeFiltro').value;
    const turmas = document.querySelectorAll('.turma-card');

    turmas.forEach(turma => {
        const cursoBadge = turma.querySelector('.curso-badge');
        const classe = turma.querySelector('.turma-header h3').textContent;
        
        const cursoCombina = cursoSelecionado === 'todos' || cursoBadge.classList.contains(cursoSelecionado);
        const classeCombina = classeSelecionada === 'todos' || classe.includes(classeSelecionada);

        turma.style.display = cursoCombina && classeCombina ? 'block' : 'none';
    });
}

// Configurar ações dos botões
function setupAcoes() {
    const actionButtons = document.querySelectorAll('.action-btn');

    actionButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const action = e.target.textContent.trim();
            const turmaCard = e.target.closest('.turma-card');
            const turmaClasse = turmaCard.querySelector('.turma-header h3').textContent;
            const turmaCurso = turmaCard.querySelector('.curso-badge').textContent;

            switch (action) {
                case 'Lançar Notas':
                    window.location.href = `lancar-notas.html?turma=${turmaClasse}&curso=${turmaCurso}`;
                    break;
                case 'Frequência':
                    window.location.href = `frequencia.html?turma=${turmaClasse}&curso=${turmaCurso}`;
                    break;
                case 'Relatório':
                    window.location.href = `relatorio.html?turma=${turmaClasse}&curso=${turmaCurso}`;
                    break;
            }
        });
    });
} 