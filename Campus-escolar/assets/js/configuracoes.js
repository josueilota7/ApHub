document.addEventListener('DOMContentLoaded', function () {
    const STORAGE_KEY = 'campusConfig';
    const modalPassword = document.getElementById('modalPassword');
    const btnAlterarPassword = document.getElementById('btnAlterarPassword');
    const btnFecharModalPassword = document.getElementById('fecharModalPassword');
    const btnConfirmarPassword = document.getElementById('btnConfirmarPassword');
    const btnGuardar = document.getElementById('btnGuardarConfig');
    const configFeedback = document.getElementById('configFeedback');
    const configTema = document.getElementById('configTema');

    var config = loadConfig();

    function loadConfig() {
        try {
            var raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : getDefaults();
        } catch (e) {
            return getDefaults();
        }
    }

    function getDefaults() {
        return {
            tema: 'light',
            notificacoes: true,
            idioma: 'pt',
            perfilVisivel: 'todos',
            mensagens: 'todos',
            mostrarEmail: false,
            mostrarAtividade: true
        };
    }

    function saveConfig() {
        config = {
            tema: document.getElementById('configTema').value,
            notificacoes: document.getElementById('configNotificacoes').checked,
            idioma: document.getElementById('configIdioma').value,
            perfilVisivel: document.getElementById('configPerfilVisivel').value,
            mensagens: document.getElementById('configMensagens').value,
            mostrarEmail: document.getElementById('configMostrarEmail').checked,
            mostrarAtividade: document.getElementById('configMostrarAtividade').checked
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
        if (config.tema) {
            document.body.setAttribute('data-theme', config.tema);
            localStorage.setItem('theme', config.tema);
            updateThemeUI(config.tema);
        }
    }

    function applyConfigToForm() {
        var el;
        if (config.tema && (el = document.getElementById('configTema'))) el.value = config.tema;
        if ((el = document.getElementById('configNotificacoes'))) el.checked = config.notificacoes !== false;
        if (config.idioma && (el = document.getElementById('configIdioma'))) el.value = config.idioma;
        if (config.perfilVisivel && (el = document.getElementById('configPerfilVisivel'))) el.value = config.perfilVisivel;
        if (config.mensagens && (el = document.getElementById('configMensagens'))) el.value = config.mensagens;
        if ((el = document.getElementById('configMostrarEmail'))) el.checked = config.mostrarEmail === true;
        if ((el = document.getElementById('configMostrarAtividade'))) el.checked = config.mostrarAtividade !== false;
    }

    function updateThemeUI(theme) {
        var btn = document.getElementById('themeToggle');
        if (!btn) return;
        var icon = btn.querySelector('i');
        var text = btn.querySelector('span');
        if (icon) icon.className = theme === 'light' ? 'uil uil-moon' : 'uil uil-sun';
        if (text) text.textContent = theme === 'light' ? 'Tema Escuro' : 'Tema Claro';
    }

    applyConfigToForm();
    var temaAtual = localStorage.getItem('theme') || config.tema || 'light';
    if (configTema) configTema.value = temaAtual;
    document.body.setAttribute('data-theme', temaAtual);
    updateThemeUI(temaAtual);

    if (configTema) {
        configTema.addEventListener('change', function () {
            var v = configTema.value;
            document.body.setAttribute('data-theme', v);
            localStorage.setItem('theme', v);
            config.tema = v;
            localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
            updateThemeUI(v);
        });
    }

    if (btnGuardar) {
        btnGuardar.addEventListener('click', function () {
            saveConfig();
            if (configFeedback) {
                configFeedback.textContent = 'Alterações guardadas.';
                configFeedback.className = 'config-feedback success';
                setTimeout(function () {
                    configFeedback.textContent = '';
                    configFeedback.className = 'config-feedback';
                }, 3000);
            }
        });
    }

    if (btnAlterarPassword && modalPassword) {
        btnAlterarPassword.addEventListener('click', function () {
            modalPassword.classList.add('config-modal-aberto');
            modalPassword.setAttribute('aria-hidden', 'false');
            document.getElementById('passwordAtual').value = '';
            document.getElementById('passwordNova').value = '';
            document.getElementById('passwordConfirmar').value = '';
        });
    }

    if (btnFecharModalPassword && modalPassword) {
        btnFecharModalPassword.addEventListener('click', fecharModalPassword);
    }

    if (modalPassword) {
        modalPassword.addEventListener('click', function (e) {
            if (e.target === modalPassword) fecharModalPassword();
        });
    }

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && modalPassword && modalPassword.classList.contains('config-modal-aberto')) fecharModalPassword();
    });

    function fecharModalPassword() {
        if (modalPassword) {
            modalPassword.classList.remove('config-modal-aberto');
            modalPassword.setAttribute('aria-hidden', 'true');
        }
    }

    if (btnConfirmarPassword) {
        btnConfirmarPassword.addEventListener('click', function () {
            var atual = document.getElementById('passwordAtual').value;
            var nova = document.getElementById('passwordNova').value;
            var confirmar = document.getElementById('passwordConfirmar').value;
            if (nova.length < 6) {
                showModalFeedback('A nova palavra-passe deve ter pelo menos 6 caracteres.', true);
                return;
            }
            if (nova !== confirmar) {
                showModalFeedback('As palavras-passe não coincidem.', true);
                return;
            }
            showModalFeedback('Palavra-passe alterada com sucesso. (Simulação – sem backend.)', false);
            setTimeout(fecharModalPassword, 1500);
        });
    }

    function showModalFeedback(msg, isError) {
        var hint = document.querySelector('.config-modal-hint');
        if (hint) {
            hint.textContent = msg;
            hint.style.color = isError ? '#ef4444' : '#10b981';
        }
    }

    var btnTerminarSessoes = document.getElementById('btnTerminarSessoes');
    if (btnTerminarSessoes) {
        btnTerminarSessoes.addEventListener('click', function () {
            if (confirm('Terminar sessão em todos os outros dispositivos? A sessão atual será mantida.')) {
                if (configFeedback) {
                    configFeedback.textContent = 'Pedido registado. As outras sessões serão terminadas.';
                    configFeedback.className = 'config-feedback success';
                    setTimeout(function () {
                        configFeedback.textContent = '';
                        configFeedback.className = 'config-feedback';
                    }, 4000);
                }
            }
        });
    }
});
