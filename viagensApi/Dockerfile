# Etapa 1: Definir a imagem base
# Usamos uma imagem oficial do Node.js na versão 20, baseada em Alpine Linux para ser leve.
FROM node:20-alpine

# Etapa 2: Definir o diretório de trabalho dentro do contêiner
# Todos os comandos subsequentes serão executados a partir deste diretório.
WORKDIR /app

# Etapa 3: Copiar os arquivos de dependência
# Copiamos package.json e package-lock.json primeiro para aproveitar o cache de camadas do Docker.
# As dependências só serão reinstaladas se esses arquivos mudarem.
COPY package*.json ./

# Etapa 4: Instalar as dependências de produção
# O flag --production garante que apenas as dependências necessárias para rodar a aplicação sejam instaladas,
# ignorando as devDependencies e mantendo a imagem final menor.
RUN npm install --production

# Etapa 5: Copiar o restante do código da aplicação
# Copia todos os outros arquivos (src, config, models, etc.) para o diretório de trabalho.
COPY . .

# Etapa 6: Expor a porta em que a aplicação roda
# Sua aplicação usa a variável de ambiente PORT, com um padrão provável de 3000.
EXPOSE 3000

# Etapa 7: Definir o comando para iniciar a aplicação
# Este é o comando que será executado quando o contêiner iniciar.
CMD [ "node", "src/server.js" ]
