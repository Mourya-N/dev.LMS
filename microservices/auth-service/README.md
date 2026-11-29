[Client]
|
| --> POST /api/auth/login
|     (username/password)
|
| <-- JWT token
|
| --> Any secure route via Gateway with:
|     Authorization: Bearer <JWT>
|
| --> API Gateway validates JWT
|
| --> Gateway forwards to service (e.g., admin-service)
