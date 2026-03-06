document.addEventListener('DOMContentLoaded', function() {
    // Chat do grupo
    const chatMensagens = document.getElementById('groupChat');
    const textarea = document.querySelector('.chat-input-area textarea');
    const enviarBtn = document.querySelector('.chat-input-area .enviar-btn');

    function adicionarMensagem(texto, tipo = 'enviada') {
        const div = document.createElement('div');
        div.classList.add('mensagem', tipo);
        div.innerHTML = `<p>${texto}</p><span class="hora">Agora</span>`;
        chatMensagens.appendChild(div);
        chatMensagens.scrollTop = chatMensagens.scrollHeight;
    }

    function enviarMensagem() {
        const texto = textarea.value.trim();
        if (texto) {
            adicionarMensagem(texto, 'enviada');
            textarea.value = '';
            textarea.focus();
        }
    }

    enviarBtn.addEventListener('click', enviarMensagem);
    textarea.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            enviarMensagem();
        }
    });

    // Materiais do grupo
    const groupMaterials = document.getElementById('groupMaterials');
    const addMaterialBtn = document.getElementById('addMaterialBtn');

    addMaterialBtn.addEventListener('click', function() {
        const nome = prompt('Nome do material:');
        if (nome) {
            const li = document.createElement('li');
            li.textContent = nome;
            groupMaterials.appendChild(li);
        }
    });
}); 