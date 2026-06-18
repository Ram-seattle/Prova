import {
    consultarDiretorComFetch,
    insertUsuario,
    sqlAtualizarUsuario,
    sqlDeletarUsuario
    
} from './script_db.js';

const formUsuario = document.getElementById('form-usuario');
const tabelaUsuarios = document.getElementById('tabela-corpo');
const btnCancelar = document.getElementById('btn-cancelar');
const formTitulo = document.getElementById('form-titulo');
const btnSalvarText = document.getElementById('btn-salvar-text');

function LimparFormulario() {
    formUsuario.reset();
    document.getElementById('user-id').value = '';

    formTitulo.textContent = "Salvar Presença";
    btnSalvarText.textContent = "Salvar Presença";
    btnCancelar.classList.add('hidden');
}

function mostrarToast(mensagem, tipo = 'succes') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');

    const cores = {
            success: 'bg-green-600',
            error: 'bg-rose-600',
            info: 'bg-blue-600'

        };
    const icones = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-triangle',
        info: 'fa-info.circle'
    };

    toast.className = `toast-enter ${cores[tipo]} toast-message`;
    toast.innerHTML = `
        <i class="fas ${icones[tipo]} text-lg"></i>
        <span>${mensagem}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity='0';
        toast.style.transform='translatex(100%)';
        toast.style.transition='all 0.3s ease';
        setTimeout(() => toast.remove(), 300)
    }, 3000 );
}

async function criartabelaEdutech() {
    const dados = await consultarDiretorComFetch();

    tabelaUsuarios.innerHTML = '';

    if (!dados || dados.length === 0) {
        tabelaUsuarios.innerHTML = `
        <tr>
            <td colspan="4" class="empty-state">
                Nenhum usuário encontrado
            </td>
        </tr>`;
    return;
    }

    dados.forEach(usuario => {
        const linha = document.createElement('tr');

        const data = new Date(usuario.data).toLocaleDateString('pt-BR')

        linha.innerHTML = `
            <td class="cell-id">#${usuario.id}</td>
            <td>
                <p class="cell-name">${usuario.aluno}</p>
                <p class="cell-data">${data}</p>
            </td>
            <td class="badge" id="badge-turma" style="justify-content: center">${usuario.turma}</td>
            <td>
                <div class="action-container">
                    <button onclick="prepararEdicao(${usuario.id}, '${usuario.aluno}', '${usuario.turma}')" class="btn-action btn-edit" title="Editar">
                        <i class="fas fa-pen"></i>
                    </button>
                    <button onclick="deletarUsuario(${usuario.id})" class="btn-action btn-delete" title="Excluir">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tabelaUsuarios.appendChild(linha);
    });             



}
window.criartabelaEdutech = criartabelaEdutech;

window.prepararEdicao = function(id, aluno, turma) {
    
    document.getElementById('user-id').value = id;
    document.getElementById('user-nome').value = aluno;
    document.getElementById('user-status').value = turma;

    formTitulo.textContent = "Editar Presença";
    btnSalvarText.textContent = "Atualizar Presença";
    btnCancelar.classList.remove('hidden');
}

async function lidarComEnvioDoFormulario(event) {
    event.preventDefault();

    const id = document.getElementById('user-id').value ;
    const aluno = document.getElementById('user-nome').value;
    const turma = document.getElementById('user-status').value;

    let sucesso = false;

    if (id) {
        console.log("Atualizando presença: ", {id, aluno, turma});
        sucesso = await sqlAtualizarUsuario(id, aluno, turma);
        if (sucesso) {
            mostrarToast("Presença atualizada com sucesso", "success");
        }
    }else {
            console.log("Cadastrando Presença: ", {aluno, turma});
            sucesso = await insertUsuario(aluno, turma);
            if (sucesso) {
                mostrarToast("Presença Confirmada", "success");
            }
        }
    if (!sucesso) {
        mostrarToast("Ocorreu um erro na operação.", "error");
        return;
    }

    LimparFormulario();
    criartabelaEdutech();
}

window.deletarUsuario = async function(id){
    if (confirm("Tem certeza que deseja remover a presença?")) {
        const sucesso = await sqlDeletarUsuario(id);

        if (sucesso) {
            mostrarToast("Presença removida com sucesso", "succes");
            criartabelaEdutech();
        }
        else {
            mostrarToast("Erro ao remover presença", "error");
        }
    }
}

formUsuario.addEventListener('submit', lidarComEnvioDoFormulario);

btnCancelar.addEventListener('click', LimparFormulario);

criartabelaEdutech();