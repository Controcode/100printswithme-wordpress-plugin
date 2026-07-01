.PHONY: up down restart logs shell activate deactivate flush list help

# Helper target to print usage instructions
help:
	@echo "WordPress Docker Plugin Development Environment Control"
	@echo "======================================================="
	@echo "Available commands:"
	@echo "  make up          - Start the Docker containers in detached mode"
	@echo "  make down        - Stop the Docker containers and clean up"
	@echo "  make restart     - Restart the Docker containers"
	@echo "  make logs        - Tail application logs"
	@echo "  make shell       - Open a bash shell inside the wordpress container"
	@echo "  make activate    - Activate the 100prints plugin"
	@echo "  make deactivate  - Deactivate the 100prints plugin"
	@echo "  make flush       - Flush the WordPress object cache"
	@echo "  make list        - List all installed plugins"
	@echo "  make debug-logs  - Stream the WordPress debug.log output"

up:
	docker compose up -d

down:
	docker compose down

restart:
	docker compose restart

logs:
	docker compose logs -f wordpress

shell:
	docker compose exec wordpress bash

activate:
	docker compose exec wordpress wp --allow-root plugin activate 100prints

deactivate:
	docker compose exec wordpress wp --allow-root plugin deactivate 100prints

flush:
	docker compose exec wordpress wp --allow-root cache flush

list:
	docker compose exec wordpress wp --allow-root plugin list

debug-logs:
	docker compose exec wordpress tail -f /var/www/html/wp-content/debug.log
