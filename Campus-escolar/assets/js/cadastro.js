document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('cadastroForm');
    const tipoSelect = document.getElementById('tipo');
    const studentFields = document.querySelectorAll('.student-fields');
    const teacherFields = document.querySelector('.teacher-fields');

    // Mostrar/ocultar campos específicos baseado no tipo de usuário
    tipoSelect.addEventListener('change', () => {
        const selectedType = tipoSelect.value;
        
        studentFields.forEach(field => {
            field.style.display = selectedType === 'student' ? 'block' : 'none';
        });
        teacherFields.style.display = selectedType === 'teacher' ? 'block' : 'none';

        // Atualizar campos required
        const classeSelect = document.getElementById('classe');
        const cursoSelect = document.getElementById('curso');
        const disciplinaSelect = document.getElementById('disciplina');

        classeSelect.required = selectedType === 'student';
        cursoSelect.required = selectedType === 'student';
        disciplinaSelect.required = selectedType === 'teacher';
    });

    // Validar e enviar formulário
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const senha = document.getElementById('senha').value;
        const confirmarSenha = document.getElementById('confirmarSenha').value;

        if (senha !== confirmarSenha) {
            alert('As senhas não coincidem!');
            return;
        }

        if (senha.length < 6) {
            alert('A senha deve ter pelo menos 6 caracteres!');
            return;
        }

        const tipo = tipoSelect.value;
        if (!tipo) {
            alert('Por favor, selecione o tipo de usuário!');
            return;
        }

        if (tipo === 'student') {
            const classe = document.getElementById('classe').value;
            const curso = document.getElementById('curso').value;
            
            if (!classe) {
                alert('Por favor, selecione sua classe!');
                return;
            }
            
            if (!curso) {
                alert('Por favor, selecione seu curso!');
                return;
            }
        }

        if (tipo === 'teacher' && !document.getElementById('disciplina').value) {
            alert('Por favor, selecione sua disciplina!');
            return;
        }

        // Criar objeto com dados do usuário
        const userData = {
            nome: document.getElementById('nome').value,
            email: document.getElementById('email').value,
            tipo: tipo,
            senha: senha,
            ...(tipo === 'student' && { 
                classe: document.getElementById('classe').value,
                curso: document.getElementById('curso').value
            }),
            ...(tipo === 'teacher' && { 
                disciplina: document.getElementById('disciplina').value 
            })
        };

        // Simular cadastro (em um sistema real, isso seria enviado para o servidor)
        console.log('Dados do cadastro:', userData);
        alert('Cadastro realizado com sucesso!');
        window.location.href = '../index.html';
    });
}); 