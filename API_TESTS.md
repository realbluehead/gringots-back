# Test API Endpoints

## Health Check i Informació

### Health Check

curl http://localhost:3000/health

### API Info

curl http://localhost:3000/

### Database Test

curl http://localhost:3000/api/test

## Users API

### Get All Users

curl http://localhost:3000/api/users

### Get User by ID

curl http://localhost:3000/api/users/1

### Create User

curl -X POST http://localhost:3000/api/users \
 -H "Content-Type: application/json" \
 -d '{"name": "Albus Dumbledore", "email": "albus@gringots.com"}'

### Update User

curl -X PUT http://localhost:3000/api/users/1 \
 -H "Content-Type: application/json" \
 -d '{"name": "Harry Potter Updated"}'

### Delete User

curl -X DELETE http://localhost:3000/api/users/4

## Pretty Output (amb jq)

Si tens `jq` instal·lat, pots fer servir aquestes comandes per veure JSON formatat:

### Get All Users (pretty)

curl -s http://localhost:3000/api/users | jq

### Health Check (pretty)

curl -s http://localhost:3000/health | jq
