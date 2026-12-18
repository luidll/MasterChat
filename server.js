const http = require('http');
const fs = require('fs');
const path = require('path');
const configurarWebSocket = require('./src/websocket');

const porta = process.env.PORT || 3000;
const endereco = '127.0.0.1';
const rotas = {
    '/': { arquivo: 'index.html', tipo: 'text/html; charset=utf-8' },
    '/index.html': { arquivo: 'index.html', tipo: 'text/html; charset=utf-8' },
    '/style.css': { arquivo: 'style.css', tipo: 'text/css; charset=utf-8' },
    '/chat.js': { arquivo: 'chat.js', tipo: 'text/javascript; charset=utf-8' }
};

const servidor = http.createServer((requisicao, resposta) => {
    if (requisicao.method !== 'GET') {
        resposta.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8', Allow: 'GET' });
        resposta.end('Método não permitido.');
        return;
    }

    const rota = requisicao.url.split('?')[0];
    if (!Object.hasOwn(rotas, rota)) {
        resposta.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        resposta.end('Página não encontrada.');
        return;
    }

    const arquivo = rotas[rota];
    const caminho = path.join(__dirname, 'public', arquivo.arquivo);
    fs.readFile(caminho, (erro, conteudo) => {
        if (erro) {
            const status = erro.code === 'ENOENT' ? 404 : 500;
            resposta.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
            resposta.end(status === 404 ? 'Página não encontrada.' : 'Erro ao ler o arquivo.');
            return;
        }

        resposta.writeHead(200, { 'Content-Type': arquivo.tipo });
        resposta.end(conteudo);
    });
});

configurarWebSocket(servidor);

servidor.on('error', (erro) => {
    if (erro.code === 'EADDRINUSE') {
        console.error(`A porta ${porta} já está em uso.`);
    } else {
        console.error('Não foi possível iniciar o servidor:', erro.message);
    }
    process.exitCode = 1;
});

servidor.listen(porta, endereco, () => {
    console.log(`MasterChat disponível em http://${endereco}:${porta}`);
});
