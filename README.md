# Remote Control — servidor inicial

Este projeto cria convites e registra a abertura de links. Ainda NÃO transmite tela nem controla aparelhos.

## Requisitos
- Node.js 18 ou superior
- Uma senha forte para o painel administrativo

## Rodar no computador
1. Abra a pasta do projeto no terminal.
2. Instale as dependências: `npm install`
3. Defina as variáveis de ambiente:
   - `ADMIN_USER=admin`
   - `ADMIN_PASSWORD=use-uma-senha-forte`
4. Inicie: `npm start`
5. Abra `http://localhost:3000/admin` e entre com as credenciais.

No Windows PowerShell, antes de iniciar:
`$env:ADMIN_USER="admin"`
`$env:ADMIN_PASSWORD="sua-senha-forte"`
`npm start`

## Publicar na internet
Hospede o projeto em um serviço compatível com Node.js. Configure `ADMIN_USER` e `ADMIN_PASSWORD` nas variáveis secretas do serviço. Não coloque senhas no código nem compartilhe o acesso ADM.

## Limitações desta primeira versão
- Convites e eventos ficam apenas na memória do servidor e somem quando ele reinicia.
- O link só funciona enquanto o servidor estiver publicado e ativo.
- A autenticação HTTP Basic protege a rota administrativa; use HTTPS no serviço de hospedagem.
- O registro guarda apenas código e horário. Não coleta IP, localização, câmera, microfone ou tela.
- Ainda não há transmissão de tela, controle remoto ou notificações push do celular.
