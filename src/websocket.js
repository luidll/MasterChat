const { WebSocketServer, WebSocket } = require('ws');

function configurarWebSocket(servidor) {
    const conexoes = new WebSocketServer({ server: servidor, path: '/chat', maxPayload: 8192 });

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

            const texto = typeof mensagem?.texto === 'string' ? mensagem.texto.trim() : '';
            if (mensagem?.tipo !== 'mensagem' || !texto || texto.length > 1000) {
                if (cliente.readyState === WebSocket.OPEN) {
                    cliente.send(JSON.stringify({ tipo: 'erro', texto: 'Mensagem inválida.' }));
                }
                return;
            }

            const resposta = JSON.stringify({ tipo: 'mensagem', texto, horario: new Date().toISOString() });
            conexoes.clients.forEach((destinatario) => {
                if (destinatario.readyState === WebSocket.OPEN) destinatario.send(resposta);
            });
        });
    });
}

module.exports = configurarWebSocket;
