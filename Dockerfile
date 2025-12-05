# Build Angular client
FROM node:20-alpine AS client-build
WORKDIR /app/client
COPY car-explorer-ui/package*.json ./
RUN npm ci
COPY car-explorer-ui/ .
RUN npm run build

# Build and publish API + static client
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

COPY CarExplorer.sln .
COPY src/Server/CarExplorer.Api/CarExplorer.Api.csproj src/Server/CarExplorer.Api/
RUN dotnet restore CarExplorer.sln

COPY src/Server/CarExplorer.Api/ src/Server/CarExplorer.Api/
COPY --from=client-build /app/client/dist/car-explorer-ui/browser/ src/Server/CarExplorer.Api/wwwroot/
RUN dotnet publish src/Server/CarExplorer.Api/CarExplorer.Api.csproj -c Release -o /app/publish /p:UseAppHost=false

# Runtime image
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
COPY --from=build /app/publish .
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
ENTRYPOINT ["dotnet", "CarExplorer.Api.dll"]
