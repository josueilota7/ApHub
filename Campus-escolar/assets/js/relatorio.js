document.addEventListener('DOMContentLoaded', () => {
    const user = checkAuth();
    if (!user) {
        window.location.href = '../index.html';
        return;
    }

    setupTheme();
    const params = getUrlParams();
    const turma = params.turma || 'Turma';
    const curso = params.curso || 'Curso';

    document.getElementById('relatorioTitulo').textContent = `Relatório - ${turma} - ${curso}`;
    document.getElementById('turmaTitulo').textContent = `${turma} - ${curso}`;

    const dados = carregarDadosRelatorio();
    preencherResumo(dados);
    preencherTabela(dados);
    document.getElementById('periodoRelatorio').textContent = dados.periodoTexto;

    document.getElementById('imprimirRelatorio').addEventListener('click', () => window.print());
});

function getUrlParams() {
    const params = new URLSearchParams(window.location.search);
    return {
        turma: params.get('turma') || '',
        curso: params.get('curso') || ''
    };
}

function getTurmaData() {
    try {
        const data = localStorage.getItem('turmaData');
        return data ? JSON.parse(data) : null;
    } catch {
        return null;
    }
}

function getTurmaFrequencia() {
    try {
        const data = localStorage.getItem('turmaFrequencia');
        return data ? JSON.parse(data) : {};
    } catch {
        return {};
    }
}

function carregarDadosRelatorio() {
    const turmaData = getTurmaData();
    const turmaFrequencia = getTurmaFrequencia();
    const alunos = (turmaData && Array.isArray(turmaData)) ? turmaData : [];

    const datasFrequencia = Object.keys(turmaFrequencia).filter(d => d && turmaFrequencia[d]);
    const totalAulas = datasFrequencia.length;

    const periodoTexto = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    const periodoCapitalized = periodoTexto.charAt(0).toUpperCase() + periodoTexto.slice(1);

    const linhas = alunos.map(aluno => {
        const pp = obterNota(aluno.notas, 'pp', '1');
        const pt = obterNota(aluno.notas, 'pt', '2');
        const media = (pp != null && pt != null) ? (parseFloat(pp) + parseFloat(pt)) / 2 : null;

        let presencas = 0;
        if (totalAulas > 0) {
            datasFrequencia.forEach(data => {
                const registo = turmaFrequencia[data].find(a => String(a.numero) === String(aluno.numero));
                if (registo && registo.presente) presencas++;
            });
        }
        const percentualFreq = totalAulas > 0 ? Math.round((presencas / totalAulas) * 100) : null;

        let status = '—';
        let statusClass = '';
        if (media != null && !isNaN(media)) {
            if (media >= 14) {
                status = 'Aprovado';
                statusClass = 'aprovado';
            } else if (media >= 10) {
                status = 'Recuperação';
                statusClass = 'recuperacao';
            } else {
                status = 'Reprovado';
                statusClass = 'reprovado';
            }
        }

        return {
            numero: aluno.numero,
            nome: aluno.nome,
            pp: pp != null ? Number(pp) : null,
            pt: pt != null ? Number(pt) : null,
            media,
            percentualFreq,
            status,
            statusClass
        };
    });

    let mediaGeral = null;
    let aprovados = 0;
    let maiorMedia = null;
    let somaFreq = 0;
    let countFreq = 0;

    linhas.forEach(l => {
        if (l.media != null && !isNaN(l.media)) {
            mediaGeral = (mediaGeral == null) ? l.media : mediaGeral + l.media;
            if (l.media >= 10) aprovados++;
            if (maiorMedia == null || l.media > maiorMedia) maiorMedia = l.media;
        }
        if (l.percentualFreq != null) {
            somaFreq += l.percentualFreq;
            countFreq++;
        }
    });

    const n = linhas.filter(l => l.media != null && !isNaN(l.media)).length;
    if (n > 0 && mediaGeral != null) mediaGeral = mediaGeral / n;
    const percentualFrequenciaGeral = countFreq > 0 ? Math.round(somaFreq / countFreq) : null;

    return {
        turma: getUrlParams().turma,
        curso: getUrlParams().curso,
        alunos: linhas,
        totalAlunos: alunos.length,
        mediaTurma: mediaGeral,
        aprovados,
        totalComNota: n,
        percentualFrequenciaGeral,
        maiorMedia,
        periodoTexto: periodoCapitalized
    };
}

function obterNota(notas, keyA, keyB) {
    if (!notas || typeof notas !== 'object') return null;
    const v = notas[keyA] ?? notas[keyB];
    if (v === undefined || v === null || v === '') return null;
    const n = parseFloat(v);
    return isNaN(n) ? null : n;
}

function preencherResumo(dados) {
    document.getElementById('totalAlunos').textContent = dados.totalAlunos;

    const mediaEl = document.getElementById('mediaTurma');
    mediaEl.textContent = dados.mediaTurma != null ? dados.mediaTurma.toFixed(1) : '—';

    const aprovadosEl = document.getElementById('aprovados');
    aprovadosEl.textContent = dados.totalComNota > 0 ? `${dados.aprovados}/${dados.totalComNota}` : '—';

    const freqEl = document.getElementById('percentualFrequencia');
    freqEl.textContent = dados.percentualFrequenciaGeral != null ? `${dados.percentualFrequenciaGeral}%` : '—';

    const maiorEl = document.getElementById('maiorMedia');
    maiorEl.textContent = dados.maiorMedia != null ? dados.maiorMedia.toFixed(1) : '—';
}

function preencherTabela(dados) {
    const tbody = document.getElementById('relatorioTbody');
    tbody.innerHTML = '';

    dados.alunos.forEach(aluno => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${aluno.numero}</td>
            <td>${aluno.nome}</td>
            <td>${aluno.pp != null ? aluno.pp.toFixed(1) : '—'}</td>
            <td>${aluno.pt != null ? aluno.pt.toFixed(1) : '—'}</td>
            <td>${aluno.media != null ? aluno.media.toFixed(1) : '—'}</td>
            <td>${aluno.percentualFreq != null ? aluno.percentualFreq + '%' : '—'}</td>
            <td><span class="status-badge ${aluno.statusClass}">${aluno.status}</span></td>
        `;
        tbody.appendChild(tr);
    });

    if (dados.alunos.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 24px; color: var(--text-muted);">Nenhum dado de turma encontrado. Lance notas e registe frequência nas respetivas páginas.</td></tr>';
    }
}

function setupTheme() {
    const themeToggle = document.getElementById('themeToggle');
    if (!themeToggle) return;
    const currentTheme = localStorage.getItem('theme') || 'light';
    document.body.setAttribute('data-theme', currentTheme);
    updateThemeButton(currentTheme);
    themeToggle.addEventListener('click', () => {
        const theme = document.body.getAttribute('data-theme');
        const next = theme === 'light' ? 'dark' : 'light';
        document.body.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
        updateThemeButton(next);
    });
}

function updateThemeButton(theme) {
    const btn = document.getElementById('themeToggle');
    if (!btn) return;
    const icon = btn.querySelector('i');
    const text = btn.querySelector('span');
    if (icon) icon.className = theme === 'light' ? 'uil uil-moon' : 'uil uil-sun';
    if (text) text.textContent = theme === 'light' ? 'Tema Escuro' : 'Tema Claro';
}
