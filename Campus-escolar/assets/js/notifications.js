/**
 * Modal de notificações - funciona em todas as páginas que tenham .notifications
 */
(function () {
    const NOTIFICACOES_MOCK = [
        { id: 1, titulo: 'Nova nota disponível', mensagem: 'A nota de TLP foi publicada.', data: '2025-03-04 10:30', lida: false },
        { id: 2, titulo: 'Reunião de pais', mensagem: 'Reunião agendada para sexta-feira às 14h.', data: '2025-03-03 09:00', lida: false },
        { id: 3, titulo: 'Aviso do professor', mensagem: 'Entrega do trabalho de TREI até dia 10.', data: '2025-03-02 16:45', lida: true },
    ];

    function abrirModalNotificacoes() {
        const existente = document.getElementById('notificacoesModalOverlay');
        if (existente) existente.remove();

        const html = `
            <div id="notificacoesModalOverlay" class="notificacoes-modal-overlay">
                <div class="notificacoes-modal">
                    <div class="notificacoes-modal-header">
                        <h3><i class="uil uil-bell"></i> Notificações</h3>
                        <button type="button" class="notificacoes-modal-fechar" aria-label="Fechar">
                            <i class="uil uil-times"></i>
                        </button>
                    </div>
                    <div class="notificacoes-modal-body">
                        <ul class="notificacoes-lista">
                            ${NOTIFICACOES_MOCK.map(n => `
                                <li class="notificacao-item ${n.lida ? 'lida' : ''}">
                                    <div class="notificacao-conteudo">
                                        <strong>${n.titulo}</strong>
                                        <p>${n.mensagem}</p>
                                        <span class="notificacao-data">${n.data}</span>
                                    </div>
                                </li>
                            `).join('')}
                        </ul>
                        ${NOTIFICACOES_MOCK.length === 0 ? '<p class="notificacoes-vazias">Nenhuma notificação.</p>' : ''}
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', html);
        const overlay = document.getElementById('notificacoesModalOverlay');

        function fechar() {
            overlay.classList.add('notificacoes-modal-saindo');
            setTimeout(() => overlay.remove(), 200);
            document.removeEventListener('keydown', teclaEsc);
        }

        overlay.querySelector('.notificacoes-modal-fechar').addEventListener('click', fechar);
        overlay.addEventListener('click', function (e) {
            if (e.target === overlay) fechar();
        });

        function teclaEsc(e) {
            if (e.key === 'Escape') fechar();
        }
        document.addEventListener('keydown', teclaEsc);
    }

    function init() {
        document.addEventListener('click', function (e) {
            const el = e.target.closest('.notifications');
            if (el) {
                e.preventDefault();
                abrirModalNotificacoes();
            }
        });
        document.addEventListener('keydown', function (e) {
            const el = document.activeElement;
            if (el && el.classList && el.classList.contains('notifications') && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                abrirModalNotificacoes();
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
