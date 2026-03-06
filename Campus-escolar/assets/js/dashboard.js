document.addEventListener('DOMContentLoaded', () => {
    // Verificar autenticação
    const user = checkAuth();
    if (!user) return;

    // Configurar informações do usuário
    document.body.setAttribute('data-role', user.role);
    document.getElementById('userName').textContent = user.name;
    document.getElementById('userRole').textContent = formatRole(user.role);

    // Configurar navegação
    setupNavigation();

    // Configurar tema
    setupTheme();

    // Configurar sidebar toggle
    setupSidebar();

    // Carregar dados iniciais
    loadDashboardData();
});

// Formatar papel do usuário
function formatRole(role) {
    const roles = {
        'student': 'Estudante',
        'teacher': 'Professor',
        'admin': 'Administrador'
    };
    return roles[role] || role;
}

// Configurar navegação
function setupNavigation() {
    const navLinks = document.querySelectorAll('.sidebar-nav a[data-section]');
    const sections = document.querySelectorAll('.dashboard-section');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetSection = link.getAttribute('data-section');

            // Atualizar links ativos
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            // Mostrar seção correta
            sections.forEach(section => {
                section.classList.remove('active');
                if (section.id === targetSection) {
                    section.classList.add('active');
                }
            });
        });
    });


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

// Configurar sidebar responsiva
function setupSidebar() {
    const toggleBtn = document.getElementById('toggleSidebar');
    const sidebar = document.getElementById('sidebar');

    toggleBtn.addEventListener('click', () => {
        sidebar.classList.toggle('active');
    });

    // Fechar sidebar ao clicar fora em dispositivos móveis
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 768 && 
            !sidebar.contains(e.target) && 
            !toggleBtn.contains(e.target) &&
            sidebar.classList.contains('active')) {
            sidebar.classList.remove('active');
        }
    });
}

// Carregar dados do dashboard
function loadDashboardData() {
    const user = JSON.parse(localStorage.getItem('userSession'));
    
    // Dados mockados para demonstração
    const mockData = {
        student: {
            grades: [
                { subject: 'TLP', grade1: 15, grade2: 18 },
                { subject: 'TREI', grade1: 18, grade2: 15 },
                { subject: 'SEAC', grade1: 18, grade2: 14 }
            ],
            schedule: [
                { day: 'Segunda', classes: ['TREI', 'TLP', 'FAI'] },
                { day: 'Terça', classes: ['OGI', 'Química', 'Empreendedorismo'] }
            ]
        },
        teacher: {
            classes: [
                { name: '10ª', students: 30, schedule: 'Segunda 13:30' },
                { name: '11ª', students: 28, schedule: 'Terça 13:30' }
            ],
            attendance: {
                total: 56,
                present: 52,
                absent: 4
            }
        },
        admin: {
            users: {
                total: 500,
                students: 450,
                teachers: 45,
                admins: 5
            },
            activeClasses: 15
        }
    };

    // Carregar dados específicos baseado no papel do usuário
    switch (user.role) {
        case 'student':
            loadStudentData(mockData.student);
            break;
        case 'teacher':
            loadTeacherData(mockData.teacher);
            break;
        case 'admin':
            loadAdminData(mockData.admin);
            break;
    }
}

// Carregar dados do estudante
function loadStudentData(data) {
    // Mock de dados de aproveitamento
    const mockDisciplinas = [
        { nome: 'TLP', mac: 18, npp: 16, npg: 17, media: 17, status: 'approved' },
        { nome: 'TREI', mac: 15, npp: 14, npg: 16, media: 15, status: 'approved' },
        { nome: 'SEAC', mac: null, npp: null, npg: null, media: null, status: 'pending' }
    ];

    // Calcular estatísticas
    const totalDisciplinas = mockDisciplinas.length;
    const aprovadas = mockDisciplinas.filter(d => d.status === 'approved').length;
    const pendentes = mockDisciplinas.filter(d => d.status === 'pending').length;
    const mediaGeral = mockDisciplinas
        .filter(d => d.media !== null)
        .reduce((acc, curr) => acc + curr.media, 0) / (totalDisciplinas - pendentes);

    // Criar seção de resumo do aproveitamento
    const mainContent = document.querySelector('.studant-section');
    const aproveitamentoSection = document.createElement('section');
    aproveitamentoSection.className = 'aproveitamento-resumo student-only';
    aproveitamentoSection.innerHTML = `
        <div class="section-header">
            <h2>Aproveitamento</h2>
            <a href="aproveitamento.html" class="ver-mais">
                Ver Detalhes <i class="uil uil-arrow-right"></i>
            </a>
        </div>
        <div class="cards-grid">
            <div class="card">
                <div class="card-icon">
                    <i class="uil uil-graduation-cap"></i>
                </div>
                <div class="card-content">
                    <h3>Média Geral</h3>
                    <div class="grade-average">${mediaGeral.toFixed(1)}</div>
                </div>
            </div>
            <div class="card">
                <div class="card-icon">
                    <i class="uil uil-check-circle"></i>
                </div>
                <div class="card-content">
                    <h3>Disciplinas Aprovadas</h3>
                    <div class="grade-average">${aprovadas}/${totalDisciplinas}</div>
                </div>
            </div>
            <div class="card">
                <div class="card-icon">
                    <i class="uil uil-clock"></i>
                </div>
                <div class="card-content">
                    <h3>Em Andamento</h3>
                    <div class="grade-average">${pendentes}</div>
                </div>
            </div>
        </div>
        
    `;

    mainContent.appendChild(aproveitamentoSection);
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

function loadTeacherData(data) {
    // Implementar carregamento de dados do professor
    console.log('Dados do professor carregados:', data);
}

function loadAdminData(data) {
    // Implementar carregamento de dados do administrador
    console.log('Dados do administrador carregados:', data);
}

// Adicionar animações aos cards
document.querySelectorAll('.card').forEach((card, index) => {
    card.style.animationDelay = `${index * 0.1}s`;
}); 