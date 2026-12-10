> **Academic team project** (Mobile Development, Instituto Vianna Júnior, 2025). Travel package app: React Native (Expo) front end and a Node.js/Express REST API with Sequelize + SQLite, deployed on AWS EC2.
>
> **My part:** most of the app screens (login/logout, home, profile, wallet, package listing and purchase history), the MVC models/controllers for travel packages, GitHub OAuth sign-up (decoding the token to prefill user data), purchase-history changes in the database and pricing API, and the API documentation below.
>
> *Projeto acadêmico em grupo. Minha parte: a maior parte das telas do app, o MVC dos pacotes, o cadastro com login do GitHub, o histórico de compras e a documentação da API.*

# Setup
O backend do projeto está na AWS em uma máquina chamada servidorMobile , será necessario adiconar ao projeto um arquivo .env que siga o padrão do arquivo .env.example.

É necessario adiconar pelo menos a variavel IP no .env para se conectar ao backend (viagensApi):
````.env
IP=<ip-do-servidor>
````

---------------------------------------------------------
# Usuários de teste:

### Agente:

Email: 
```
admin@gmail.com

```` 
Senha:
```
123
```

### Cliente:

Email: 
```
user@gmail.com

```` 
Senha:
```
123
```


# Documentação da API - Viagens

Este documento lista todos os endpoints disponíveis na API `viagensApi`.

**Base URL:** `http://{IP}:{PORT}`
(Exemplo: `http://192.168.0.105:3000`)

**Autenticação:**
A maioria das rotas requer um token JWT. O token deve ser enviado no header `Authorization`.
Header: `Authorization: Bearer {SEU_TOKEN}`

---

## 1. Autenticação

### Login
Autentica um usuário e retorna o token JWT.
- **Método:** `POST`
- **Rota:** `/auth/login`
- **Body:**
  ```json
  {
    "email": "user@gmail.com",
    "password": "123"
  }
  ```
- **Exemplo cURL:**
  ```bash
  curl -X POST http://{IP}:{PORT}/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"user@gmail.com","password":"123"}'
  ```

### Registro (Requer Admin)
Cria um novo usuário. **Nota:** Esta rota exige token de administrador.
- **Método:** `POST`
- **Rota:** `/auth/register`
- **Headers:** `Authorization: Bearer {TOKEN_ADMIN}`
- **Body:**
  ```json
  {
    "nome": "Novo Usuario",
    "email": "novo@email.com",
    "password": "123",
    "perfil": "CLIENTE"
  }
  ```

### Login Social (GitHub)
Inicia o fluxo de autenticação via GitHub.
- **Método:** `GET`
- **Rota:** `/auth/github?redirect_uri={URI}`

### Callback GitHub
Rota de callback para o OAuth do GitHub.
- **Método:** `GET`
- **Rota:** `/auth/github/callback?code={CODE}`

---

## 2. Pacotes (Internos)

### Listar Pacotes
Retorna todos os pacotes cadastrados no banco local.
- **Método:** `GET`
- **Rota:** `/packages`
- **Headers:** `Authorization: Bearer {TOKEN}`

### Obter Pacote por ID
- **Método:** `GET`
- **Rota:** `/packages/:id`
- **Headers:** `Authorization: Bearer {TOKEN}`

### Criar Pacote (Admin)
- **Método:** `POST`
- **Rota:** `/packages`
- **Headers:** `Authorization: Bearer {TOKEN_ADMIN}`
- **Body:**
  ```json
  {
    "destination": "Paris",
    "description": "5 dias em Paris",
    "price": 5000,
    "image": "url_da_imagem"
  }
  ```

### Atualizar Pacote (Admin)
- **Método:** `PUT`
- **Rota:** `/packages/:id`
- **Headers:** `Authorization: Bearer {TOKEN_ADMIN}`

### Deletar Pacote (Admin)
- **Método:** `DELETE`
- **Rota:** `/packages/:id`
- **Headers:** `Authorization: Bearer {TOKEN_ADMIN}`

### Comprar Pacote Interno
Realiza a compra de um pacote do banco local.
- **Método:** `POST`
- **Rota:** `/packages/purchase`
- **Headers:** `Authorization: Bearer {TOKEN}`
- **Body:**
  ```json
  {
    "packageId": 1,
    "paymentMethod": "money", 
    "milesToUse": 0
  }
  ```
  *`paymentMethod` pode ser: 'money', 'miles', ou 'both'.*

---

## 3. Carteira & Transações

### Ver Carteira
Retorna o saldo de dinheiro e milhas do usuário logado.
- **Método:** `GET`
- **Rota:** `/carteira`
- **Headers:** `Authorization: Bearer {TOKEN}`

### Extrato
Retorna o histórico de transações da carteira.
- **Método:** `GET`
- **Rota:** `/carteira/extrato`
- **Headers:** `Authorization: Bearer {TOKEN}`

### Depositar
Adiciona saldo em dinheiro à carteira.
- **Método:** `POST`
- **Rota:** `/carteira/depositar`
- **Headers:** `Authorization: Bearer {TOKEN}`
- **Body:**
  ```json
  {
    "amount": 1000
  }
  ```

---

## 4. Histórico & Dashboard

### Histórico de Compras
Lista as compras realizadas pelo usuário.
- **Método:** `GET`
- **Rota:** `/history`
- **Query Params (Opcionais):** `startDate`, `endDate`, `destination`
- **Headers:** `Authorization: Bearer {TOKEN}`

### Cancelar Compra
Cancela uma compra e estorna os valores/milhas.
- **Método:** `POST`
- **Rota:** `/history/cancel/:id`
- **Headers:** `Authorization: Bearer {TOKEN}`

### Estatísticas do Dashboard
Retorna resumo de gastos e milhas.
- **Método:** `GET`
- **Rota:** `/dashboard/stats`
- **Query Params:** `period` (ex: '7days', '30days', 'year')
- **Headers:** `Authorization: Bearer {TOKEN}`

---

## 5. Integração Amadeus (Externo)

### Cotação de Pacote
- **Método:** `POST`
- **Rota:** `/amadeus/quote`
- **Headers:** `Authorization: Bearer {TOKEN}`
- **Body:**
  ```json
  {
    "origin": "GRU",
    "destination": "PAR",
    "departureDate": "2025-12-01",
    "returnDate": "2025-12-10",
    "adults": 1
  }
  ```

### Buscar Voos
- **Método:** `POST`
- **Rota:** `/amadeus/flights`
- **Headers:** `Authorization: Bearer {TOKEN}`

### Buscar Hotéis (por Cidade)
- **Método:** `POST`
- **Rota:** `/amadeus/hotels`
- **Headers:** `Authorization: Bearer {TOKEN}`
- **Body:**
  ```json
  { "cityCode": "PAR" }
  ```

### Ofertas de Hotéis
- **Método:** `POST`
- **Rota:** `/amadeus/hotel-offers`
- **Headers:** `Authorization: Bearer {TOKEN}`

### Pacotes Prontos (Amadeus)
- **Método:** `GET`
- **Rota:** `/amadeus/packages`
- **Query Params:** `origin`, `maxResults`
- **Headers:** `Authorization: Bearer {TOKEN}`

### Comprar Pacote Amadeus
- **Método:** `POST`
- **Rota:** `/amadeus/purchase`
- **Headers:** `Authorization: Bearer {TOKEN}`
- **Body:**
  ```json
  {
    "destination": "Paris",
    "totalPrice": 5000,
    "paymentMethod": "money",
    "milesToUse": 0,
    "flightPrice": 3000,
    "hotelPrice": 2000
  }
  ```

---

## 6. Mock API (Pacotes Simulados)

### Listar Todos (Mock)
- **Método:** `GET`
- **Rota:** `/mock/packages`
- **Headers:** `Authorization: Bearer {TOKEN}`

### Pacotes Aleatórios (Mock)
- **Método:** `GET`
- **Rota:** `/mock/packages/random`
- **Query Params:** `count`
- **Headers:** `Authorization: Bearer {TOKEN}`

### Buscar por ID (Mock)
- **Método:** `GET`
- **Rota:** `/mock/packages/:id`
- **Headers:** `Authorization: Bearer {TOKEN}`

### Pesquisar (Mock)
- **Método:** `GET`
- **Rota:** `/mock/packages/search/:query`
- **Headers:** `Authorization: Bearer {TOKEN}`

### Filtrar por Preço (Mock)
- **Método:** `GET`
- **Rota:** `/mock/packages/price/:min/:max`
- **Headers:** `Authorization: Bearer {TOKEN}`

### Comprar Pacote Mock
- **Método:** `POST`
- **Rota:** `/mock/packages/purchase`
- **Headers:** `Authorization: Bearer {TOKEN}`
- **Body:**
  ```json
  {
    "destination": "Destino Mock",
    "price": 1500,
    "paymentMethod": "money",
    "milesToUse": 0
  }
  ```

---

## 7. Outras Rotas

### Rota Privada (Teste)
- **Método:** `GET`
- **Rota:** `/private`
- **Headers:** `Authorization: Bearer {TOKEN}`

### Rota Agente (Teste)
- **Método:** `GET`
- **Rota:** `/agent`
- **Headers:** `Authorization: Bearer {TOKEN_ADMIN}`

### Rota Cliente (Teste)
- **Método:** `GET`
- **Rota:** `/client`
- **Headers:** `Authorization: Bearer {TOKEN}`


