document.addEventListener('DOMContentLoaded', function () {
    var chatMensagens = document.getElementById('chatMensagens');
    var chatInput = document.getElementById('chatInput');
    var btnEnviar = document.getElementById('btnEnviar');
    var chatTyping = document.getElementById('chatTyping');

    if (!chatMensagens || !chatInput || !btnEnviar) return;

    function formatHora() {
        var d = new Date();
        return d.getHours().toString().padStart(2, '0') + ':' + d.getMinutes().toString().padStart(2, '0');
    }

    function adicionarMensagem(texto, tipo) {
        tipo = tipo || 'enviada';
        var wrap = document.createElement('div');
        wrap.className = 'mensagem-wrap ' + tipo;

        if (tipo === 'recebida') {
            wrap.innerHTML =
                '<img src="./img/prof-gauss.jpg" class="mensagem-avatar" alt="">' +
                '<div class="mensagem recebida">' +
                '<p>' + escapeHtml(texto) + '</p>' +
                '<div class="mensagem-meta"><span class="hora">' + formatHora() + '</span></div>' +
                '</div>';
        } else {
            wrap.innerHTML =
                '<div class="mensagem enviada">' +
                '<p>' + escapeHtml(texto) + '</p>' +
                '<div class="mensagem-meta">' +
                '<span class="hora">' + formatHora() + '</span>' +
                '<i class="uil uil-check-double mensagem-lida" title="Lida"></i>' +
                '</div></div>';
        }
        chatMensagens.appendChild(wrap);
        chatMensagens.scrollTop = chatMensagens.scrollHeight;
    }

    function escapeHtml(text) {
        var div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function enviarMensagem() {
        var texto = chatInput.value.trim();
        if (!texto) return;
        adicionarMensagem(texto, 'enviada');
        chatInput.value = '';
        chatInput.style.height = 'auto';
        if (chatTyping) chatTyping.style.display = 'none';
    }

    btnEnviar.addEventListener('click', enviarMensagem);

    chatInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            enviarMensagem();
        }
    });

    chatInput.addEventListener('input', function () {
        if (chatTyping && chatInput.value.trim()) chatTyping.style.display = 'flex';
        else if (chatTyping) chatTyping.style.display = 'none';
        this.style.height = 'auto';
        this.style.height = Math.min(this.scrollHeight, 120) + 'px';
    });

    chatInput.addEventListener('focus', function () {
        this.parentElement.classList.add('focus');
    });
    chatInput.addEventListener('blur', function () {
        this.parentElement.classList.remove('focus');
    });

    var conversas = document.querySelectorAll('.conversa');
    conversas.forEach(function (el) {
        el.addEventListener('click', function () {
            conversas.forEach(function (c) { c.classList.remove('ativa'); });
            this.classList.add('ativa');
        });
    });
});
