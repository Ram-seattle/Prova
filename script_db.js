const DATABASE_URL = "postgresql://neondb_owner:npg_zqFGbh5lW8vT@ep-plain-credit-acyi6koy-pooler.sa-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

console.log("Minha string de conexão é: ", DATABASE_URL);

const host = new URL(DATABASE_URL).host;
const neonHttpsEndPoint = `https://${host}/sql`;

const NEON_API_TOKEN = "https://ep-crimson-bonus-acdekdzg.apirest.sa-east-1.aws.neon.tech/neondb/rest/v1";

async function executarQueryNeon(querySQL, parametros = []) {
    try {
        const resposta = await fetch(neonHttpsEndPoint, {
            method: 'POST',
            headers: {
                'Neon-Connection-String': DATABASE_URL,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                query: querySQL,
                params: parametros
            })
        });

        if (!resposta.ok) {
            const erroTexto = await resposta.text();
            throw new Error(`Erro HTTP ${resposta.status}: ${erroTexto}`);
        }

        const dados = await resposta.json();
        return dados.rows;
    } catch (erro) {
        console.error("Falha ao comuniucar com o banco de dados: ", erro);
        return null;
    }
}

export async function insertUsuario(aluno, turma) {
    console.log("Registrando Presença: ", {aluno, turma} )
    const query = 'INSERT INTO edutech (aluno, turma) VALUES ($1, $2) RETURNING *';
    const params = [aluno, turma];

    const linhas = await executarQueryNeon(query, params);
    return linhas !== null;
}

export async function consultarDiretorComFetch() {
    console.log("Buscando presenças...");

    const query = 'SELECT * FROM edutech ORDER BY data DESC';
    const linhas = await executarQueryNeon(query);
    return linhas || [];
}

export async function sqlAtualizarUsuario(id, aluno, turma) {
    console.log("Atualizando lista de Presença, ID: ", id);
    const query = 'UPDATE edutech SET aluno = $1, turma = $2 WHERE id = $3 RETURNING *';

    const params = [aluno, turma, id];

    const linhas = await executarQueryNeon(query, params);
    return linhas !== null;
}

export async function sqlDeletarUsuario(id) {
    console.log("Removendo presença. ID: ", id);

    const query = 'DELETE FROM edutech WHERE id = $1 RETURNING *';

    const params = [id];

    const linhas = await executarQueryNeon(query, params);
    return linhas !== null;
}