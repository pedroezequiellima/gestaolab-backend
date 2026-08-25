# ESTÁGIO 1: Build (Preparação e Compilação)
FROM node:20-alpine AS builder
WORKDIR /app

# Copia os arquivos de dependência
COPY package*.json ./
COPY prisma ./prisma/

# Instala TODAS as dependências (incluindo as de desenvolvimento)
RUN npm ci

# Copia o resto do código
COPY . .

# Gera o cliente do Prisma e compila o código TypeScript para JavaScript
RUN npx prisma generate
RUN npm run build

# ESTÁGIO 2: Produção (A Caixa Final)
FROM node:20-alpine
WORKDIR /app

# Copia apenas os arquivos de dependência
COPY package*.json ./
COPY prisma ./prisma/

# Instala APENAS dependências de produção (ignora eslint, typescript, ts-node, etc)
RUN npm ci --omit=dev

# Gera o cliente do Prisma novamente para o ambiente de produção
RUN npx prisma generate

# Copia o código já compilado (JavaScript) do estágio anterior
COPY --from=builder /app/dist ./dist

EXPOSE 3000

# Comando para iniciar o servidor em produção
CMD ["npm", "run", "start:prod"]