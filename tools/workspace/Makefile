# Run from the directory containing both Selftask repositories.
.PHONY: check build install db db-stop dev be fe

check:
	pnpm -C selftask-be run check
	pnpm -C selftask-fe run check

build:
	pnpm -C selftask-be run build
	pnpm -C selftask-fe run build

install:
	pnpm -C selftask-be install --frozen-lockfile
	pnpm -C selftask-fe install --frozen-lockfile

db:
	pnpm -C selftask-be run db:setup

db-stop:
	cd selftask-be && docker compose stop db

dev: db
	$(MAKE) -j2 be fe

be:
	PORT=3001 pnpm -C selftask-be run start:dev

fe:
	PORT=3000 pnpm -C selftask-fe run dev

.PHONY: start start-api start-web
start: db
	$(MAKE) -j2 start-api start-web

start-api:
	PORT=3001 pnpm -C selftask-be run start:prod

start-web:
	PORT=3000 pnpm -C selftask-fe run start
