document.addEventListener('DOMContentLoaded', function () {
    const modal = document.getElementById('modalCriarGrupo');
    const btnAbrir = document.getElementById('abrirModalGrupo');
    const btnFechar = document.getElementById('fecharModalGrupo');
    const btnCriar = document.getElementById('btnCriarGrupo');
    const nomeInput = document.getElementById('nomeGrupo');
    const descInput = document.getElementById('descGrupo');
    const gruposLista = document.getElementById('gruposLista');
    const pesquisaInput = document.getElementById('pesquisaGrupos');
    const gruposVazios = document.getElementById('gruposVazios');

    if (!modal || !gruposLista) return;

    // Abrir modal
    if (btnAbrir) {
        btnAbrir.addEventListener('click', function () {
            modal.classList.add('grupos-modal-aberto');
            modal.setAttribute('aria-hidden', 'false');
            nomeInput.value = '';
            descInput.value = '';
            setTimeout(function () { nomeInput.focus(); }, 100);
        });
    }

    // Fechar modal
    function fecharModal() {
        modal.classList.remove('grupos-modal-aberto');
        modal.setAttribute('aria-hidden', 'true');
    }

    if (btnFechar) btnFechar.addEventListener('click', fecharModal);

    modal.addEventListener('click', function (e) {
        if (e.target === modal) fecharModal();
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && modal.classList.contains('grupos-modal-aberto')) fecharModal();
    });

    // Criar grupo
    if (btnCriar && nomeInput) {
        btnCriar.addEventListener('click', function () {
            var nome = nomeInput.value.trim();
            var desc = descInput.value.trim();
            if (!nome) {
                nomeInput.focus();
                return;
            }
            var card = document.createElement('article');
            card.className = 'grupo-card';
            card.setAttribute('data-nome', nome);
            card.setAttribute('data-desc', desc || '');
            card.innerHTML = [
                '<div class="grupo-card-icon"><i class="uil uil-users-alt"></i></div>',
                '<h3>' + escapeHtml(nome) + '</h3>',
                '<p>' + escapeHtml(desc || 'Sem descrição.') + '</p>',
                '<span class="grupo-membros"><i class="uil uil-user"></i> 1 membro</span>',
                '<button type="button" class="btn-entrar entrar-grupo"><i class="uil uil-sign-in-alt"></i> Entrar</button>'
            ].join('');
            gruposLista.appendChild(card);
            nomeInput.value = '';
            descInput.value = '';
            fecharModal();
            atualizarMensagemVazia();
        });
    }

    // Entrar no grupo (delegação)
    gruposLista.addEventListener('click', function (e) {
        var btn = e.target.closest('.entrar-grupo');
        if (!btn) return;
        var card = btn.closest('.grupo-card');
        var nome = card ? (card.getAttribute('data-nome') || card.querySelector('h3').textContent) : '';
        window.location.href = 'grupo_matemática.html?grupo=' + encodeURIComponent(nome || 'Grupo');
    });

    // Pesquisa
    if (pesquisaInput) {
        pesquisaInput.addEventListener('input', filtrarGrupos);
        pesquisaInput.addEventListener('keyup', filtrarGrupos);
    }

    function filtrarGrupos() {
        var q = (pesquisaInput && pesquisaInput.value) ? pesquisaInput.value.trim().toLowerCase() : '';
        var cards = gruposLista.querySelectorAll('.grupo-card');
        var visiveis = 0;
        cards.forEach(function (card) {
            var nome = (card.getAttribute('data-nome') || '').toLowerCase();
            var desc = (card.getAttribute('data-desc') || '').toLowerCase();
            var match = !q || nome.indexOf(q) !== -1 || desc.indexOf(q) !== -1;
            card.classList.toggle('grupo-card-oculto', !match);
            if (match) visiveis++;
        });
        atualizarMensagemVazia(visiveis);
    }

    function atualizarMensagemVazia(visiveis) {
        if (!gruposVazios) return;
        if (typeof visiveis === 'undefined') {
            visiveis = gruposLista.querySelectorAll('.grupo-card:not(.grupo-card-oculto)').length;
        }
        gruposVazios.style.display = visiveis === 0 ? 'block' : 'none';
    }

    function escapeHtml(text) {
        var div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
});
