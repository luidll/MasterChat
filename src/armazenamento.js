const fs = require('fs');
const path = require('path');

const diretorio = path.join(__dirname, '..', 'data');
const arquivo = path.join(diretorio, 'mensagens.json');
const temporario = path.join(diretorio, 'mensagens.tmp');
let mensagens;

try {
    fs.mkdirSync(diretorio, { recursive: true });
    if (!fs.existsSync(arquivo)) fs.writeFileSync(arquivo, '[]', { encoding: 'utf8', flag: 'wx' });
    mensagens = JSON.parse(fs.readFileSync(arquivo, 'utf8'));
    if (!Array.isArray(mensagens) || !mensagens.every((mensagem) => mensagem && mensagem.tipo === 'mensagem' && typeof mensagem.usuarioId === 'string' && mensagem.usuarioId && typeof mensagem.nome === 'string' && mensagem.nome && typeof mensagem.texto === 'string' && mensagem.texto && typeof mensagem.horario === 'string' && !Number.isNaN(Date.parse(mensagem.horario)))) {
        throw new Error('Estrutura de mensagens inválida.');
    }
} catch (erro) {
    throw new Error(`Não foi possível inicializar o armazenamento: ${erro.message}`);
}

function obterHistorico() {
    return mensagens.slice();
}

function armazenarMensagem(mensagem) {
    const atualizadas = [...mensagens, mensagem];
    fs.writeFileSync(temporario, JSON.stringify(atualizadas, null, 4), 'utf8');
    fs.renameSync(temporario, arquivo);
    mensagens = atualizadas;
}

module.exports = { obterHistorico, armazenarMensagem };
