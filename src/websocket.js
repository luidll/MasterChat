const { WebSocketServer, WebSocket } = require('ws');
const { randomUUID } = require('crypto');
const { obterHistorico, armazenarMensagem } = require('./armazenamento');

function configurarWebSocket(servidor) {
    const conexoes = new WebSocketServer({ server: servidor, path: '/chat', maxPayload: 8192 });

    function distribuir(mensagem) {
        const dados = JSON.stringify(mensagem);
        conexoes.clients.forEach((cliente) => {
            if (cliente.usuario && cliente.readyState === WebSocket.OPEN) cliente.send(dados);
        });
    }

    function atualizarUsuarios() {
        const usuarios = Array.from(conexoes.clients)
            .filter((cliente) => cliente.usuario && cliente.readyState === WebSocket.OPEN)
            .map((cliente) => cliente.usuario);
        distribuir({ tipo: 'usuarios', usuarios });
    }

    conexoes.on('error', (erro) => {
        if (erro.code !== 'EADDRINUSE') console.error('Erro no servidor WebSocket:', erro.message);
    });

    conexoes.on('connection', (cliente) => {
        cliente.on('error', (erro) => {
            console.error('Erro na conexão WebSocket:', erro.message);
        });

        cliente.on('message', (dados, binario) => {
            let mensagem;
            try {
                if (!binario) mensagem = JSON.parse(dados.toString());
            } catch (erro) {
                mensagem = null;
            }

            if (mensagem?.tipo === 'identificacao') {
                const nome = typeof mensagem.nome === 'string' ? mensagem.nome.trim() : '';
                const duplicado = Array.from(conexoes.clients).some((outro) => outro.usuario && outro.readyState === WebSocket.OPEN && outro.usuario.nome.toLowerCase() === nome.toLowerCase());
                if (cliente.usuario || nome.length < 2 || nome.length > 30 || /[\u0000-\u001f\u007f-\u009f]/.test(mensagem.nome) || duplicado) {
                    cliente.send(JSON.stringify({ tipo: 'erro', texto: 'Nome inválido ou já utilizado.' }));
                    return;
                }
                cliente.usuario = { id: randomUUID(), nome };
                cliente.send(JSON.stringify({ tipo: 'identificado', ...cliente.usuario }));
                cliente.send(JSON.stringify({ tipo: 'historico', mensagens: obterHistorico() }));
                atualizarUsuarios();
                return;
            }

            const texto = typeof mensagem?.texto === 'string' ? mensagem.texto.trim() : '';
            if (!cliente.usuario || mensagem?.tipo !== 'mensagem' || !texto || texto.length > 1000) {
                if (cliente.readyState === WebSocket.OPEN) {
                    cliente.send(JSON.stringify({ tipo: 'erro', texto: 'Mensagem inválida.' }));
                }
                return;
            }

            const resposta = { tipo: 'mensagem', usuarioId: cliente.usuario.id, nome: cliente.usuario.nome, texto, horario: new Date().toISOString() };
            try {
                armazenarMensagem(resposta);
            } catch (erro) {
                console.error('Erro ao armazenar mensagem:', erro.message);
                if (cliente.readyState === WebSocket.OPEN) cliente.send(JSON.stringify({ tipo: 'erro', texto: 'Não foi possível salvar a mensagem.' }));
                return;
            }
            distribuir(resposta);
        });

        cliente.on('close', () => {
            if (cliente.usuario) atualizarUsuarios();
        });
    });
}

module.exports = configurarWebSocket;
