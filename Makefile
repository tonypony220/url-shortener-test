.DEFAULT_GOAL := help
.PHONY: help install up down logs db migrate back front test clean

help: ## list available commands
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk -F':.*## ' '{printf "  make %-8s %s\n", $$1, $$2}'

install: ## install backend and frontend dependencies
	cd backend && npm install
	cd frontend && npm install

up: .env ## build and start the whole stack in docker
	docker compose up -d --build

down: ## stop containers, keep the volume
	docker compose down

clean: ## remove containers, the volume and images built for this project
	docker compose down -v --rmi local

logs: ## follow container logs
	docker compose logs -f

# development: postgres in docker, both apps from source (`make back` + `make front`)
db: .env backend/.env ## start only postgres and apply migrations
	docker compose up -d postgres
	cd backend && npx prisma migrate deploy

migrate: backend/.env ## create and apply a new migration
	cd backend && npx prisma migrate dev

back: backend/.env ## run the backend in watch mode
	cd backend && npm run start:dev

front: frontend/.env.local ## run the frontend in dev mode
	cd frontend && npm run dev

test: ## run backend and frontend tests (no database needed)
	cd backend && npm test
	cd frontend && npm test

.env:
	cp .env.example .env

backend/.env:
	cp backend/.env.example backend/.env

frontend/.env.local:
	cp frontend/.env.example frontend/.env.local
