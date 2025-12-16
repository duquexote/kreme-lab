# Instruções para push para o GitHub

## Opção 1: Download e Push Local

1. **Baixe o projeto do Replit:**
   - Clique nos 3 pontos (menu) no canto superior direito do Replit
   - Selecione "Download as zip"

2. **Extraia e faça push:**

```bash
# Extraia o arquivo zip
unzip workspace.zip -d kreme-lab
cd kreme-lab

# Inicialize o repositório Git
git init

# Configure seu usuário Git
git config user.email "seu_email@exemplo.com"
git config user.name "Seu Nome"

# Adicione todos os arquivos
git add .

# Faça o commit
git commit -m "Sistema KremeLab - Gestão de Projetos Cosméticos"

# Adicione o repositório remoto
git remote add origin https://github.com/duquexote/kreme-lab.git

# Push para o GitHub
git push -u origin main
```

## Opção 2: Conectar Replit ao GitHub (Recomendado)

1. No Replit, vá para **Tools** > **Git**
2. Clique em **Connect to GitHub**
3. Autorize o Replit a acessar sua conta GitHub
4. Selecione o repositório `duquexote/kreme-lab`
5. O Replit sincronizará automaticamente

## Notas importantes:

- Se o repositório já tiver arquivos, use `git pull --rebase origin main` antes do push
- Para autenticação no GitHub, use um **Personal Access Token** em vez de senha
- Crie o token em: GitHub > Settings > Developer settings > Personal access tokens

## Estrutura do Projeto

O KremeLab é um sistema fullstack de gestão de projetos cosméticos:

- **Frontend**: React + TailwindCSS + shadcn/ui
- **Backend**: Express.js com API RESTful  
- **Banco de dados**: PostgreSQL via Drizzle ORM
- **Autenticação**: Sistema baseado em roles (admin, salesperson, production, quality)
