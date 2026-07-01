# change StatsController.kt to use userId 2 to see what it returns
sed -i '' 's/val userId = 1L/val userId = 2L/g' gudoknamu-api/src/main/kotlin/com/gudoknamu/api/interfaces/rest/StatsController.kt
./gudoknamu-api/gradlew build -x test -p gudoknamu-api
# Wait, actually I can't easily restart the server, but I can check the exact response I get if I restart.
