
# API Viagens

API para um sistema de pacotes de viagens.

## Endpoints

### Autenticação

- `POST /auth/register`
  - Registra um novo usuário.
  - Exemplo de `curl`:
    ```bash
    curl -X POST -H "Content-Type: application/json" -d '{
      "nome": "Seu Nome",
      "email": "seuemail@example.com",
      "password": "suasenha"
    }' http://localhost:3000/auth/register
    ```

- `POST /auth/login`
  - Realiza o login de um usuário.
  - Exemplo de `curl`:
    ```bash
    curl -X POST -H "Content-Type: application/json" -d '{
      "email": "seuemail@example.com",
      "password": "suasenha"
    }' http://localhost:3000/auth/login
    ```

- `GET /auth/github`
  - Autenticação com o GitHub.
  - Exemplo de `curl`:
    ```bash
    curl -X GET "http://localhost:3000/auth/github?redirect_uri=http://localhost:8080/auth/callback"
    ```

### Pacotes

- `GET /packages`
  - Retorna todos os pacotes de viagem.
  - Exemplo de `curl`:
    ```bash
    curl -H "Authorization: Bearer <seu-token>" http://localhost:3000/packages
    ```

- `POST /packages`
  - Cria um novo pacote de viagem (requer perfil de administrador).
  - Exemplo de `curl`:
    ```bash
    curl -X POST -H "Content-Type: application/json" -H "Authorization: Bearer <seu-token>" -d '{
      "destination": "Nova Cidade",
      "description": "Descrição do pacote",
      "price": 2000,
      "image": "url_da_imagem"
    }' http://localhost:3000/packages
    ```

- `PUT /packages/:id`
  - Atualiza um pacote de viagem (requer perfil de administrador).
  - Exemplo de `curl`:
    ```bash
    curl -X PUT -H "Content-Type: application/json" -H "Authorization: Bearer <seu-token>" -d '{
      "price": 2200
    }' http://localhost:3000/packages/1
    ```

- `DELETE /packages/:id`
  - Deleta um pacote de viagem (requer perfil de administrador).
  - Exemplo de `curl`:
    ```bash
    curl -X DELETE -H "Authorization: Bearer <seu-token>" http://localhost:3000/packages/1
    ```

- `POST /packages/purchase`
  - Realiza a compra de um pacote de viagem.
  - Exemplo de `curl`:
    ```bash
    curl -X POST -H "Content-Type: application/json" -H "Authorization: Bearer <seu-token>" -d '{
      "packageId": 1,
      "paymentMethod": "money"
    }' http://localhost:3000/packages/purchase
    ```

### Histórico

- `GET /history`
  - Retorna o histórico de compras do usuário.
  - Exemplo de `curl`:
    ```bash
    curl -H "Authorization: Bearer <seu-token>" http://localhost:3000/history
    ```

- `POST /history/cancel/:id`
  - Cancela uma compra.
  - Exemplo de `curl`:
    ```bash
    curl -X POST -H "Authorization: Bearer <seu-token>" http://localhost:3000/history/cancel/1
    ```

### Dashboard

- `GET /dashboard/stats`
  - Retorna as estatísticas do dashboard do usuário.
  - Exemplo de `curl`:
    ```bash
    curl -H "Authorization: Bearer <seu-token>" http://localhost:3000/dashboard/stats
    ```

### Carteira

- `GET /carteira`
  - Retorna as informações da carteira do usuário.
  - Exemplo de `curl`:
    ```bash
    curl -H "Authorization: Bearer <seu-token>" http://localhost:3000/carteira
    ```

- `POST /carteira/depositar`
  - Realiza um depósito na carteira do usuário.
  - Exemplo de `curl`:
    ```bash
    curl -X POST -H "Content-Type: application/json" -H "Authorization: Bearer <seu-token>" -d '{
      "amount": 500
    }' http://localhost:3000/carteira/depositar
    ```

### Amadeus

- `POST /amadeus/flights`
  - Busca por voos.
  - Exemplo de `curl`:
    ```bash
    curl -X POST -H "Content-Type: application/json" -H "Authorization: Bearer <seu-token>" -d '{
      "origin": "GRU",
      "destination": "MIA",
      "departureDate": "2026-01-01"
    }' http://localhost:3000/amadeus/flights
    ```

- `POST /amadeus/hotels`
  - Busca por hotéis.
  - Exemplo de `curl`:
    ```bash
    curl -X POST -H "Content-Type: application/json" -H "Authorization: Bearer <seu-token>" -d '{
      "cityCode": "RIO"
    }' http://localhost:3000/amadeus/hotels
    ```

- `GET /amadeus/packages`
  - Retorna pacotes prontos da Amadeus.
  - Exemplo de `curl`:
    ```bash
    curl -X GET -H "Authorization: Bearer <seu-token>" http://localhost:3000/amadeus/packages?origin=GRU
    ```

- `POST /amadeus/purchase`
  - Realiza a compra de um pacote da Amadeus.
  - Exemplo de `curl`:
    ```bash
    curl -X POST -H "Content-Type: application/json" -H "Authorization: Bearer <seu-token>" -d '{
      "destination": "Miami",
      "totalPrice": 3500.50,
      "paymentMethod": "money"
    }' http://localhost:3000/amadeus/purchase
    ```
