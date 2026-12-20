# Run from the directory containing both Selftask repositories.
.PHONY: check build install dev be fe

check:
	pnpm -C selftask-be run check
	pnpm -C selftask-fe run check

build:
	pnpm -C selftask-be run build
	pnpm -C selftask-fe run build

install:
	pnpm -C selftask-be install --frozen-lockfile
	pnpm -C selftask-fe install --frozen-lockfile

dev:
	$(MAKE) -j2 be fe

be:
	PORT=3001 pnpm -C selftask-be run start:dev

fe:
	PORT=3000 pnpm -C selftask-fe run dev
