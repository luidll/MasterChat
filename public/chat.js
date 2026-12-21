const estado = document.querySelector('#estado');
const cabecalho = document.querySelector('.cabecalho');
const cabecalhoDireita = document.querySelector('.cabecalho-direita');
const erroEntrada = document.querySelector('#erro-entrada');
const erroChat = document.querySelector('#erro-chat');
const identificacao = document.querySelector('#identificacao');
const entrada = document.querySelector('#entrada');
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

function apresentarErro(mensagem) {
    erroEntrada.textContent = '';
    erroChat.textContent = '';
    if (mensagem) (chat.hidden ? erroEntrada : erroChat).textContent = mensagem;
}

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
    const propria = mensagem.usuarioId === usuarioId;
    const item = document.createElement('div');
    const meta = document.createElement('div');
    const remetente = document.createElement('span');
    const dataHora = document.createElement('span');
    const balao = document.createElement('div');
    item.className = propria ? 'mensagem propria' : 'mensagem recebida';
    meta.className = 'mensagem-meta';
    remetente.className = 'mensagem-remetente';
    remetente.textContent = propria ? 'Você' : mensagem.nome;
    dataHora.className = 'mensagem-horario';
    dataHora.textContent = `${horario.toLocaleDateString('pt-BR')} ${horario.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
    meta.append(remetente, dataHora);
    balao.className = 'balao';
    balao.textContent = mensagem.texto;
    item.append(meta, balao);
    mensagens.appendChild(item);
    mensagens.scrollTop = mensagens.scrollHeight;
}

conexao.addEventListener('open', () => {
    estado.textContent = 'Conectado';
    estado.dataset.estado = 'conectado';
    nome.disabled = false;
    entrar.disabled = false;
});

conexao.addEventListener('message', (evento) => {
    let mensagem;
    try {
        mensagem = JSON.parse(evento.data);
    } catch (falha) {
        apresentarErro('Não foi possível interpretar a mensagem recebida.');
        return;
    }

    if (mensagem?.tipo === 'erro' && typeof mensagem.texto === 'string') {
        apresentarErro(mensagem.texto);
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
        participante.hidden = false;
        cabecalhoDireita.appendChild(estado);
        cabecalho.hidden = false;
        entrada.hidden = true;
        chat.hidden = false;
        texto.disabled = false;
        enviar.disabled = false;
        apresentarErro('');
        texto.focus();
        return;
    }

    if (mensagem?.tipo === 'usuarios' && Array.isArray(mensagem.usuarios)) {
        usuarios.replaceChildren();
        mensagem.usuarios.forEach((usuario) => {
            const item = document.createElement('li');
            const avatar = document.createElement('span');
            const nomeUsuario = document.createElement('span');
            const presenca = document.createElement('span');
            item.className = usuario.id === usuarioId ? 'usuario usuario-atual' : 'usuario';
            avatar.className = 'avatar';
            avatar.textContent = Array.from(usuario.nome)[0].toLocaleUpperCase('pt-BR');
            avatar.setAttribute('aria-hidden', 'true');
            nomeUsuario.className = 'nome-usuario';
            nomeUsuario.textContent = usuario.id === usuarioId ? `${usuario.nome} (Você)` : usuario.nome;
            presenca.className = 'presenca';
            presenca.setAttribute('aria-hidden', 'true');
            item.append(avatar, nomeUsuario, presenca);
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
    estado.dataset.estado = 'desconectado';
    desabilitarControles();
});

conexao.addEventListener('error', () => {
    estado.textContent = 'Erro de conexão';
    estado.dataset.estado = 'erro';
    apresentarErro('Não foi possível manter a conexão com o servidor.');
    desabilitarControles();
});

identificacao.addEventListener('submit', (evento) => {
    evento.preventDefault();
    if (identificando || conexao.readyState !== WebSocket.OPEN) return;
    identificando = true;
    nome.disabled = true;
    entrar.disabled = true;
    apresentarErro('');
    conexao.send(JSON.stringify({ tipo: 'identificacao', nome: nome.value }));
});

formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const conteudo = texto.value.trim();
    if (!usuarioId || !conteudo || conexao.readyState !== WebSocket.OPEN) return;
    conexao.send(JSON.stringify({ tipo: 'mensagem', texto: conteudo }));
    texto.value = '';
    apresentarErro('');
    texto.focus();
});
