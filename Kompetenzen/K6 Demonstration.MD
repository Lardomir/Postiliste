git switch main
git pull origin main
docker compose down
cd ..
git clone https://github.com/Lardomir/Postiliste.git Postiliste-k6-proof
cd Postiliste-k6-proof
npm run dev:setup

docker compose ps

docker compose down
cd ..\Postiliste
npm run docker:up
