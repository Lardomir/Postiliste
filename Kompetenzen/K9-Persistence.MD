docker compose down
docker compose up -d --wait

docker compose exec db psql -U postiliste -d postiliste -c "SELECT id, title, description FROM shopping_lists;"
