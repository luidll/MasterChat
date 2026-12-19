# MasterChat

Aplicação web de chat em tempo real desenvolvida como projeto acadêmico da disciplina Desenvolvimento Voltado à Web III, do curso de Análise e Desenvolvimento de Sistemas da UNIGRAN.

## Tecnologias

- Node.js e servidor HTTP nativo.
- WebSocket com a biblioteca `ws`.
- HTML, CSS e JavaScript.
- Arquivo JSON para armazenamento das mensagens.

## Pré-requisitos

- Node.js e npm instalados. O projeto foi testado com Node.js v24.20.0 e npm 11.19.0.
- Git para clonar o repositório.
- Navegador com suporte a WebSocket.

## Instalação

```bash
git clone https://github.com/luidll/MasterChat.git
cd MasterChat
npm install
```

## Execução

Na pasta do projeto, execute:

```bash
npm start
```

Acesse [http://127.0.0.1:3000](http://127.0.0.1:3000) no navegador. Para encerrar o servidor, pressione `Ctrl+C` no terminal.

Para testar a comunicação, abra duas ou mais abas do navegador, informe um nome diferente em cada uma e envie mensagens. As mensagens serão exibidas em tempo real para os participantes conectados.

## Persistência

As mensagens são armazenadas em `data/mensagens.json`. O arquivo e o diretório são criados automaticamente na primeira execução. Após reiniciar o servidor, o histórico é recuperado e apresentado aos participantes quando entram no chat.

## Estrutura do projeto

```text
MasterChat/
├── public/
│   ├── index.html
│   ├── style.css
│   └── chat.js
├── src/
│   ├── websocket.js
│   └── armazenamento.js
├── data/
│   └── mensagens.json
├── server.js
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

O diretório `data` e o arquivo de mensagens são gerados durante a execução e não são versionados.

## Autor

Luis Felipe Gonçalves Moraes
