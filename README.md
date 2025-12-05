# Car Explorer

Angular + ASP.NET Core app (NET 9) that lets users select a car make, model year, and vehicle type, then view matching models using the live NHTSA APIs.

## Stack
- Backend: ASP.NET Core 9 Web API (`src/Server/CarExplorer.Api`)
- Frontend: Angular 17 + Bootstrap 5 (`car-explorer-ui`)
- Docker: multi-stage image serving the built Angular app from the ASP.NET Core site

## Project layout
- `src/Server/CarExplorer.Api` – REST API proxy to NHTSA (endpoints under `/api/...`)
- `car-explorer-ui` – Angular frontend (standalone components, Bootstrap styling)
- `Dockerfile` – builds Angular, publishes API, serves on port `8080`

## Local development
Prereqs: .NET 9 SDK, Node 18+ (tested with Node 20), npm.

1) Backend
```bash
dotnet restore
dotnet run --project src/Server/CarExplorer.Api/CarExplorer.Api.csproj
# API listens on http://localhost:5224 (per launchSettings.json)
```

2) Frontend (runs against the API via proxy)
```bash
cd car-explorer-ui
npm install
npm start
# Angular dev server at http://localhost:4200
```

## API surface (backend)
- `GET /api/makes` – all makes
- `GET /api/makes/{makeId}/types` – vehicle types for a make
- `GET /api/makes/{makeId}/models?year=YYYY&vehicleType=TYPE` – models filtered by year and type

## Docker
Build and run the combined image (Angular + API, served on port 8080):
```bash
docker build -t car-explorer .
docker run --rm -p 8080:8080 car-explorer
# Open http://localhost:8080
```

## AWS deployment (one-container path)
1) Create an ECR repo (e.g., `car-explorer`).
2) Authenticate and push the image:
```bash
aws ecr get-login-password --region <region> | docker login --username AWS --password-stdin <acct>.dkr.ecr.<region>.amazonaws.com
docker build -t car-explorer .
docker tag car-explorer:latest <acct>.dkr.ecr.<region>.amazonaws.com/car-explorer:latest
docker push <acct>.dkr.ecr.<region>.amazonaws.com/car-explorer:latest
```
3) Provision ECS Fargate (or Elastic Beanstalk “Docker” platform):
   - Task definition with one container from the pushed image, container port `8080`.
   - Service with a public Application Load Balancer forwarding HTTP 80 -> target port 8080.
   - Security group allowing HTTP ingress on the load balancer.
4) Update the service/task whenever you push a new image.

## GitHub hand-off
I can initialize git here, but you’ll need to create the GitHub repo and provide credentials. Steps:
```bash
git init
git add .
git commit -m "Initial car explorer app"
git remote add origin git@github.com:<you>/<repo>.git
git push -u origin main
```

## Testing
- Backend: `dotnet test` (no unit tests yet).
- Frontend: `cd car-explorer-ui && npm test`.
- Manual: start backend + `npm start`, verify makes/types/models flow.
