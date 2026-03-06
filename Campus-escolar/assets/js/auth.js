// Usuários mockados para simulação
const mockUsers = {
    'estudante@escola.com': {
        password: '123456',
        role: 'student',
        name: 'Milton Moniz',
        class: '13ª'
    },
    'professor@escola.com': {
        password: '123456',
        role: 'teacher',
        name: 'Gauss de Sousa',
        subject: 'TREI'
    },
    'admin@escola.com': {
        password: '123456',
        role: 'admin',
        name: 'Danilson Panduleny',
        department: 'Direção'
    }
};

// Função para autenticar usuário
function authenticateUser(email, password) {
    const user = mockUsers[email];
    if (!user) {
        return { success: false, message: 'Usuário não encontrado.' };
    }

    if (user.password !== password) {
        return { success: false, message: 'Senha incorreta.' };
    }

    // Criar sessão do usuário
    const session = {
        email,
        role: user.role,
        name: user.name,
        timestamp: new Date().toISOString()
    };

    // Salvar sessão no localStorage
    localStorage.setItem('userSession', JSON.stringify(session));
    return { success: true, user: session };
}

// Função para verificar se usuário está logado
function checkAuth() {
    const session = localStorage.getItem('userSession');
    if (!session) {
        window.location.href = '/index.html';
        return null;
    }
    return JSON.parse(session);
}

// Função para fazer logout
function logout() {
    localStorage.removeItem('userSession');
    window.location.href = '/index.html';
}

// Adicionar handlers de autenticação aos formulários
document.addEventListener('DOMContentLoaded', () => {
    const dashboardForm = document.getElementById('dashboardLoginForm');
    const socialForm = document.getElementById('socialLoginForm');

    if (dashboardForm) {
        dashboardForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = e.target.querySelector('input[type="email"]').value;
            const password = e.target.querySelector('input[type="password"]').value;

            const authResult = authenticateUser(email, password);
            if (authResult.success) {
                window.location.href = 'pages/dashboard.html';
            } else {
                alert(authResult.message);
            }
        });
    }

    if (socialForm) {
        socialForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = e.target.querySelector('input[type="email"]').value;
            const password = e.target.querySelector('input[type="password"]').value;

            const authResult = authenticateUser(email, password);
            if (authResult.success) {
                window.location.href = 'pages/social.html';
            } else {
                alert(authResult.message);
            }
        });
    }
}); 