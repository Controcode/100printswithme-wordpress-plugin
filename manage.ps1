# WordPress Docker Plugin Development Environment Control
# Usage: .\manage.ps1 [action]
param (
    [Parameter(Mandatory=$false, Position=0)]
    [ValidateSet("up", "down", "restart", "logs", "shell", "activate", "deactivate", "flush", "list", "debug-logs")]
    [string]$Action = "help"
)

switch ($Action) {
    "up" {
        docker compose up -d
        Write-Host "WordPress started at http://localhost:8080" -ForegroundColor Green
        Write-Host "phpMyAdmin started at http://localhost:8081" -ForegroundColor Green
    }
    "down" {
        docker compose down
    }
    "restart" {
        docker compose restart
    }
    "logs" {
        docker compose logs -f wordpress
    }
    "shell" {
        docker compose exec wordpress bash
    }
    "activate" {
        docker compose exec wordpress wp --allow-root plugin activate 100prints
    }
    "deactivate" {
        docker compose exec wordpress wp --allow-root plugin deactivate 100prints
    }
    "flush" {
        docker compose exec wordpress wp --allow-root cache flush
    }
    "list" {
        docker compose exec wordpress wp --allow-root plugin list
    }
    "debug-logs" {
        docker compose exec wordpress tail -f /var/www/html/wp-content/debug.log
    }
    Default {
        Write-Host "Available commands:" -ForegroundColor Yellow
        Write-Host "  .\manage.ps1 up          - Start the Docker containers"
        Write-Host "  .\manage.ps1 down        - Stop the Docker containers"
        Write-Host "  .\manage.ps1 restart     - Restart the Docker containers"
        Write-Host "  .\manage.ps1 logs        - Tail container logs"
        Write-Host "  .\manage.ps1 shell       - Open bash shell in container"
        Write-Host "  .\manage.ps1 activate    - Activate the plugin"
        Write-Host "  .\manage.ps1 deactivate  - Deactivate the plugin"
        Write-Host "  .\manage.ps1 flush       - Flush cache"
        Write-Host "  .\manage.ps1 list        - List plugins"
        Write-Host "  .\manage.ps1 debug-logs  - Stream debug.log output"
    }
}
