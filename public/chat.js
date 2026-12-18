const estado = document.querySelector('#estado');
const mensagens = document.querySelector('#mensagens');
const erro = document.querySelector('#erro');
const formulario = document.querySelector('#formulario');
const texto = document.querySelector('#texto');
const enviar = document.querySelector('#enviar');
const protocolo = location.protocol === 'https:' ? 'wss:' : 'ws:';
const conexao = new WebSocket(`${protocolo}//${location.host}/chat`);

conexao.addEventListener('open', () => {
    estado.textContent = 'Conectado';
    texto.disabled = false;
    enviar.disabled = false;
});

conexao.addEventListener('message', (evento) => {
    let mensagem;
    try {
        mensagem = JSON.parse(evento.data);
    } catch (falha) {
        erro.textContent = 'Não foi possível interpretar a mensagem recebida.';
        return;
    }

    if (mensagem && mensagem.tipo === 'erro' && typeof mensagem.texto === 'string') {
        erro.textContent = mensagem.texto;
        return;
    }

    if (!mensagem || mensagem.tipo !== 'mensagem' || typeof mensagem.texto !== 'string' || typeof mensagem.horario !== 'string') return;
    const horario = new Date(mensagem.horario);
    if (Number.isNaN(horario.getTime())) return;
    const item = document.createElement('p');
    item.textContent = `${horario.toLocaleTimeString('pt-BR')} - ${mensagem.texto}`;
    mensagens.appendChild(item);
    mensagens.scrollTop = mensagens.scrollHeight;
});

conexao.addEventListener('close', () => {
    estado.textContent = 'Desconectado';
    texto.disabled = true;
    enviar.disabled = true;
});

conexao.addEventListener('error', () => {
    estado.textContent = 'Erro de conexão';
    erro.textContent = 'Não foi possível manter a conexão com o servidor.';
    texto.disabled = true;
    enviar.disabled = true;
});

formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const conteudo = texto.value.trim();
    if (!conteudo || conexao.readyState !== WebSocket.OPEN) return;
    conexao.send(JSON.stringify({ tipo: 'mensagem', texto: conteudo }));
    texto.value = '';
    erro.textContent = '';
    texto.focus();
});
