# Instruções para push para o GitHub

Para fazer push deste projeto para o repositório GitHub específico, siga estas etapas:

1. Certifique-se de ter o Git instalado em sua máquina local.
2. Clone ou baixe este projeto do Replit para sua máquina local.
3. Dentro da pasta do projeto, execute os seguintes comandos:

```bash
# Inicialize o repositório Git (se ainda não existir)
git init

# Configure seu usuário Git (se necessário)
git config user.email "seu_email@exemplo.com"
git config user.name "Seu Nome"

# Adicione todos os arquivos ao controle de versão
git add .

# Faça um commit das mudanças
git commit -m "Versão inicial do KremeCRM"

# Adicione o repositório remoto
git remote add origin https://github.com/duquexote/kremecrm.git

# Push para o repositório remoto (vai precisar de autenticação GitHub)
git push -u origin main
```

## Notas importantes:

1. Se o repositório remoto já tiver arquivos, você pode precisar fazer um `git pull` antes do push.
2. Se estiver usando o GitHub CLI, você pode autenticar usando `gh auth login`.
3. Você pode precisar usar tokens de acesso pessoal em vez de senha para autenticação.
4. Certifique-se de que tem permissões de escrita no repositório.

## Conteúdo do projeto

O KremeCRM está estruturado como um aplicativo fullstack:

- **Frontend**: React com TailwindCSS e shadcn/ui
- **Backend**: Express.js com API RESTful
- **Banco de dados**: PostgreSQL via Drizzle ORM
- **Autenticação**: Sistema baseado em roles com diferentes níveis de acesso