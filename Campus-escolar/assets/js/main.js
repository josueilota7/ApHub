// Gerenciamento de Tema
document.addEventListener('DOMContentLoaded', () => {
    // Verificar tema salvo
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.body.setAttribute('data-theme', savedTheme);

    // Botão de alternar tema
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = themeToggle.querySelector('i');
    const themeText = themeToggle.querySelector('span');

    // Atualizar tema inicial
    updateThemeButton(savedTheme);

    themeToggle.addEventListener('click', () => {
        const currentTheme = document.body.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        document.body.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeButton(newTheme);
    });

    // Atualizar texto e ícone do botão baseado no tema atual
    function updateThemeButton(theme) {
        themeIcon.className = 'uil uil-sun';
        themeText.textContent = theme === 'light' ? 'Tema Escuro' : 'Tema Claro';
    }
});

// Animações de entrada
document.addEventListener('DOMContentLoaded', () => {
    const loginCards = document.querySelectorAll('.login-card');
    loginCards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.2}s`;
    });
});

// Validação de Formulários
function validateForm(formId) {
    const form = document.getElementById(formId);
    const emailInput = form.querySelector('input[type="email"]');
    const passwordInput = form.querySelector('input[type="password"]');

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!emailRegex.test(emailInput.value)) {
        alert('Por favor, insira um email válido.');
        return false;
    }

    if (passwordInput.value.length < 6) {
        alert('A senha deve ter pelo menos 6 caracteres.');
        return false;
    }

    return true;
}

// Event Listeners para os formulários
document.getElementById('dashboardLoginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (validateForm('dashboardLoginForm')) {
        window.location.href = 'pages/dashboard.html';
    }
});

document.getElementById('socialLoginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (validateForm('socialLoginForm')) {
        window.location.href = 'pages/social.html';
    }
}); 