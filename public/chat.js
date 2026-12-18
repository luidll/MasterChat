const estado = document.querySelector('#estado');
const erro = document.querySelector('#erro');
const identificacao = document.querySelector('#identificacao');
const nome = document.querySelector('#nome');
const entrar = document.querySelector('#entrar');
const chat = document.querySelector('#chat');
const participante = document.querySelector('#participante');
const quantidade = document.querySelector('#quantidade');
const usuarios = document.querySelector('#usuarios');
const mensagens = document.querySelector('#mensagens');
const formulario = document.querySelector('#formulario');
const texto = document.querySelector('#texto');
const enviar = document.querySelector('#enviar');
const protocolo = location.protocol === 'https:' ? 'wss:' : 'ws:';
const conexao = new WebSocket(`${protocolo}//${location.host}/chat`);
let usuarioId = null;
let identificando = false;

function desabilitarControles() {
    nome.disabled = true;
    entrar.disabled = true;
    texto.disabled = true;
    enviar.disabled = true;
}

function apresentarMensagem(mensagem) {
    if (mensagem?.tipo !== 'mensagem' || typeof mensagem.texto !== 'string' || typeof mensagem.nome !== 'string' || typeof mensagem.horario !== 'string') return;
    const horario = new Date(mensagem.horario);
    if (Number.isNaN(horario.getTime())) return;
    const item = document.createElement('p');
    item.className = mensagem.usuarioId === usuarioId ? 'propria' : 'recebida';
    item.textContent = `${mensagem.nome} - ${horario.toLocaleTimeString('pt-BR')}: ${mensagem.texto}`;
    mensagens.appendChild(item);
    mensagens.scrollTop = mensagens.scrollHeight;
}

conexao.addEventListener('open', () => {
    estado.textContent = 'Conectado';
    nome.disabled = false;
    entrar.disabled = false;
});

conexao.addEventListener('message', (evento) => {
    let mensagem;
    try {
        mensagem = JSON.parse(evento.data);
    } catch (falha) {
        erro.textContent = 'Não foi possível interpretar a mensagem recebida.';
        return;
    }

    if (mensagem?.tipo === 'erro' && typeof mensagem.texto === 'string') {
        erro.textContent = mensagem.texto;
        if (identificando) {
            identificando = false;
            nome.disabled = false;
            entrar.disabled = false;
        }
        return;
    }

    if (mensagem?.tipo === 'identificado' && typeof mensagem.id === 'string' && typeof mensagem.nome === 'string') {
        usuarioId = mensagem.id;
        identificando = false;
        participante.textContent = mensagem.nome;
        identificacao.hidden = true;
        chat.hidden = false;
        texto.disabled = false;
        enviar.disabled = false;
        erro.textContent = '';
        texto.focus();
        return;
    }

    if (mensagem?.tipo === 'usuarios' && Array.isArray(mensagem.usuarios)) {
        usuarios.replaceChildren();
        mensagem.usuarios.forEach((usuario) => {
            const item = document.createElement('li');
            item.textContent = usuario.nome;
            usuarios.appendChild(item);
        });
        quantidade.textContent = mensagem.usuarios.length;
        return;
    }

    if (mensagem?.tipo === 'historico' && Array.isArray(mensagem.mensagens)) {
        mensagem.mensagens.forEach(apresentarMensagem);
        return;
    }

    apresentarMensagem(mensagem);
});

conexao.addEventListener('close', () => {
    estado.textContent = 'Desconectado';
    desabilitarControles();
});

conexao.addEventListener('error', () => {
    estado.textContent = 'Erro de conexão';
    erro.textContent = 'Não foi possível manter a conexão com o servidor.';
    desabilitarControles();
});

identificacao.addEventListener('submit', (evento) => {
    evento.preventDefault();
    if (identificando || conexao.readyState !== WebSocket.OPEN) return;
    identificando = true;
    nome.disabled = true;
    entrar.disabled = true;
    erro.textContent = '';
    conexao.send(JSON.stringify({ tipo: 'identificacao', nome: nome.value }));
});

formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const conteudo = texto.value.trim();
    if (!usuarioId || !conteudo || conexao.readyState !== WebSocket.OPEN) return;
    conexao.send(JSON.stringify({ tipo: 'mensagem', texto: conteudo }));
    texto.value = '';
    erro.textContent = '';
    texto.focus();
});
