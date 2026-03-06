// Gerenciamento do Perfil
document.addEventListener('DOMContentLoaded', () => {
    // Verificar autenticação
    const user = checkAuth();
    if (!user) return;

    // Configurar informações do usuário
    document.body.setAttribute('data-role', user.role);

    // Carregar informações do perfil
    loadProfileInfo();

    // Configurar navegação da barra lateral
    setupSidebarNavigation();
});

// Carregar informações do perfil
function loadProfileInfo() {
    const userSession = JSON.parse(localStorage.getItem('userSession'));
    if (!userSession) return;

    const user = mockUsers[userSession.email];
    if (!user) return;

    // Atualizar nome do usuário em todos os lugares
    const userNameElements = document.querySelectorAll('#userName');
    userNameElements.forEach(element => {
        element.textContent = user.name;
    });

    // Atualizar informações específicas do perfil
    const profileElements = {
        name: document.getElementById('profileName'),
        role: document.getElementById('profileRole'),
        email: document.getElementById('profileEmail'),
        class: document.getElementById('profileClass'),
        course: document.getElementById('profileCourse'),
        subject: document.getElementById('profileSubject'),
        department: document.getElementById('profileDepartment')
    };

    // Atualizar informações básicas
    if (profileElements.name) profileElements.name.textContent = user.name;
    if (profileElements.role) profileElements.role.textContent = formatRole(user.role);
    if (profileElements.email) profileElements.email.textContent = userSession.email;

    // Atualizar informações específicas por tipo de usuário
    switch (user.role) {
        case 'student':
            if (profileElements.class) profileElements.class.textContent = user.class;
            if (profileElements.course) profileElements.course.textContent = 'Informática';
            break;
        case 'teacher':
            if (profileElements.subject) profileElements.subject.textContent = user.subject;
            break;
        case 'admin':
            if (profileElements.department) profileElements.department.textContent = user.department;
            break;
    }

    // Configurar visibilidade das seções
    setupSectionVisibility(user.role);
}

// Configurar visibilidade das seções baseado no papel do usuário
function setupSectionVisibility(role) {
    const sections = {
        student: document.querySelectorAll('.student-only'),
        teacher: document.querySelectorAll('.teacher-only'),
        admin: document.querySelectorAll('.admin-only')
    };

    // Ocultar todas as seções primeiro
    Object.values(sections).forEach(elements => {
        elements.forEach(el => el.style.display = 'none');
    });

    // Mostrar apenas as seções relevantes
    if (sections[role]) {
        sections[role].forEach(el => el.style.display = 'block');
    }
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

// Configurar navegação da barra lateral
function setupSidebarNavigation() {
    const navLinks = document.querySelectorAll('.left-sidebar nav a');
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            // Remover classe active de todos os links
            navLinks.forEach(l => l.classList.remove('active'));
            // Adicionar classe active ao link clicado
            link.classList.add('active');
        });
    });
} 