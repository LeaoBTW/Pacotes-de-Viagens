Configuração do Ambiente Local

Este guia vai te ajudar a descobrir o seu endereço IP local e criar o arquivo ``.env.local`` com ele.
Esse IP será usado para conectar o projeto à sua máquina local ou à rede local.

🔍 Passo 1: Descobrir seu IP local
💻 Windows

Abra o Prompt de Comando (CMD).

Digite o comando:
```
ipconfig
```


Procure a linha parecida com:
```
Endereço IPv4. . . . . . . . . . . . : 192.168.x.x
```


Anote o número (exemplo: 192.168.0.105).

🗂️ Passo 2: Criar o arquivo .env.local

Dentro da raiz da pasta ``pagotedeviagens``, crie um novo arquivo chamado:

```
.env.local
```


Dentro dele, adicione a variável de ambiente com o seu IP local.
Exemplo:
```
IP=192.168.0.105
```

Salve o arquivo.


Para Rodar o projeto deve-se baixar as dependências do FrontEnd (``viagens``) e do BackEnd (``viagensApi``), execute esse comando no terminal dentro da pasta ``pacotedeviagens``

```
npm run config
```

Agora vai poder rodar projeto execute o seguinte comando na pasta ``pacotedeviageens``
ele vai rodar tanto o front quanto o backend em em um teminal 
```
npm run dev
```