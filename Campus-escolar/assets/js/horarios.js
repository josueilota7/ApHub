// Dados mockados dos horários
const horarioData = {
    horarioSemanal: [
        {
            hora: '07:30 - 09:00',
            aulas: {
                segunda: { disciplina: 'TLP', professor: 'António Capingala', sala: 'Lab 2' },
                terca: { disciplina: 'TREI', professor: 'Gauss de Sousa', sala: 'Lab 2' },
                quarta: { disciplina: 'SEAC', professor: 'Danilson Panduleny', sala: 'Sala 16' },
                quinta: { disciplina: 'TLP', professor: 'António Capingala', sala: 'Lab 2' },
                sexta: { disciplina: 'TREI', professor: 'Gauss de Sousa', sala: 'Lab 2' }
            }
        },
        {
            hora: '09:15 - 10:45',
            aulas: {
                segunda: { disciplina: 'SEAC', professor: 'Danilson Panduleny', sala: 'Lab 1' },
                terca: { disciplina: 'TLP', professor: 'António Capingala', sala: 'Lab 3' },
                quarta: { disciplina: 'TREI', professor: 'Gauss de Sousa', sala: 'Lab 2' },
                quinta: { disciplina: 'SEAC', professor: 'Danilson Panduleny', sala: 'Lab 1' },
                sexta: { disciplina: 'TLP', professor: 'António Capingala', sala: 'Lab 3' }
            }
        },
        {
            hora: '11:00 - 12:30',
            aulas: {
                segunda: { disciplina: 'TREI', professor: 'Gauss de Sousa', sala: 'Lab 2' },
                terca: { disciplina: 'SEAC', professor: 'Danilson Panduleny', sala: 'Lab 1' },
                quarta: { disciplina: 'TLP', professor: 'António Capingala', sala: 'Lab 3' },
                quinta: { disciplina: 'TREI', professor: 'Gauss de Sousa', sala: 'Lab 2' },
                sexta: { disciplina: 'SEAC', professor: 'Danilson Panduleny', sala: 'Lab 1' }
            }
        }
    ],
    lembretes: [
        {
            tipo: 'avaliacao',
            disciplina: 'TLP',
            descricao: 'Avaliação TLP',
            data: 'Próxima Segunda-feira'
        },
        {
            tipo: 'trabalho',
            disciplina: 'TREI',
            descricao: 'Entrega do Trabalho de TREI',
            data: 'Quinta-feira'
        }
    ]
};


// Inicializar a página de horários
document.addEventListener('DOMContentLoaded', () => {
    // Verificar autenticação
    const user = checkAuth();
    if (!user || user.role !== 'student') {
        window.location.href = 'dashboard.html';
        return;
    }

    // Configurar nome do usuário
    document.getElementById('userName').textContent = user.name;
    document.getElementById('userRole').textContent = formatRole(user.role);

    // Configurar tema
    setupTheme();

    // Adicionar tooltips às disciplinas
    setupTooltips();

    // Destacar aula atual
    destacarAulaAtual();

    // Atualizar próximas aulas
    atualizarProximasAulas();
});

// Configurar tooltips para as disciplinas
function setupTooltips() {
    const disciplinas = document.querySelectorAll('.subject');
    disciplinas.forEach(disciplina => {
        const horario = disciplina.closest('tr').querySelector('.time').textContent;
        const dia = Array.from(disciplina.parentElement.children).indexOf(disciplina);
        const aula = encontrarAula(horario, dia);

        if (aula) {
            disciplina.title = `Professor: ${aula.professor}\nSala: ${aula.sala}`;
        }
    });
}

// Encontrar informações da aula
function encontrarAula(horario, diaIndex) {
    const dias = ['', 'segunda', 'terca', 'quarta', 'quinta', 'sexta'];
    const dia = dias[diaIndex];
    
    const aulaInfo = horarioData.horarioSemanal.find(h => h.hora === horario);
    return aulaInfo ? aulaInfo.aulas[dia] : null;
}

// Destacar aula atual
function destacarAulaAtual() {
    const agora = new Date();
    const diaSemana = agora.getDay();
    const hora = agora.getHours();
    const minutos = agora.getMinutes();

    if (diaSemana >= 1 && diaSemana <= 5) { // Segunda a Sexta
        const horarioAtual = `${hora}:${minutos.toString().padStart(2, '0')}`;
        const disciplinas = document.querySelectorAll('.subject');

        disciplinas.forEach(disciplina => {
            const horario = disciplina.closest('tr').querySelector('.time').textContent;
            const [inicio] = horario.split(' - ');
            const [fimHora, fimMinuto] = horario.split(' - ')[1].split(':');

            if (estaNoHorario(horarioAtual, inicio, `${fimHora}:${fimMinuto}`)) {
                disciplina.style.transform = 'scale(1.05)';
                disciplina.style.boxShadow = '0 0 10px var(--primary-color)';
            }
        });
    }
}


// Verificar se horário atual está dentro do período da aula
function estaNoHorario(atual, inicio, fim) {
    return atual >= inicio && atual <= fim;
}

// Atualizar próximas aulas
function atualizarProximasAulas() {
    const agora = new Date();
    const diaSemana = agora.getDay();
    const horarioAtual = `${agora.getHours()}:${agora.getMinutes().toString().padStart(2, '0')}`;

    if (diaSemana >= 1 && diaSemana <= 5) {
        const proximasAulas = encontrarProximasAulas(horarioAtual);
        atualizarCardsProximasAulas(proximasAulas);
    }
}

// Encontrar próximas aulas
function encontrarProximasAulas(horarioAtual) {
    return horarioData.horarioSemanal
        .filter(horario => horario.hora.split(' - ')[0] > horarioAtual)
        .slice(0, 2);
}

// Atualizar cards de próximas aulas
function atualizarCardsProximasAulas(proximasAulas) {
    const container = document.querySelector('.next-classes-list');
    container.innerHTML = '';

    proximasAulas.forEach(aula => {
        const card = document.createElement('div');
        card.className = 'next-class-card';
        card.innerHTML = `
            <div class="class-time">
                <i class="uil uil-clock"></i>
                <span>${aula.hora}</span>
            </div>
            <div class="class-info">
                <h3>${aula.aulas.segunda.disciplina}</h3>
                <p>Prof. ${aula.aulas.segunda.professor}</p>
                <p>Sala: ${aula.aulas.segunda.sala}</p>
            </div>
        `;
        container.appendChild(card);
    });
}

// Formatar papel do usuário
function formatRole(role) {
    const roles = {
        'student': 'Estudante',
        'teacher': 'Professor',
        'admin': 'Administrador'
    };
    return roles[role] || role;
}

// Configurar tema
function setupTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const currentTheme = localStorage.getItem('theme') || 'light';
    
    document.body.setAttribute('data-theme', currentTheme);
    updateThemeButton(currentTheme);

    themeToggle.addEventListener('click', () => {
        const newTheme = document.body.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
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