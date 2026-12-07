🏆 SportMatch App — Gestión de Jugadores, Equipos y Partidos

Aplicación Full-Stack diseñada a partir del diseño y diagrama de arquitectura teniendo en cuenta el flujo de negocio proporcionado. Permite a los usuarios registrarse, gestionar su perfil deportivo, crear o unirse a equipos, y organizar partidos en escenarios deportivos respetando restricciones de capacidad y tiempo.

📋 ¿De qué se trata la aplicación?

El sistema modela una plataforma deportiva con el siguiente flujo operativo:

Acceso (App → Login → Registrarse / Ingresar):

Los usuarios inician sesión o crean una cuenta nueva que automáticamente instancia su entidad Player y su Perfil (Profile).

Gestión del Jugador (Player):

Cada jugador cuenta con un atributo de tiempo disponible (available_time).

Regla de Negocio (Time <= 0): Si el tiempo disponible del jugador llega a 0 o menos, el sistema bloquea su capacidad para crear o unirse a nuevos equipos o partidos.

Gestión de Equipos (Team):

Un jugador puede ejecutar Create (crear un equipo nuevo como capitán) o Join (unirse a un equipo existente).

Regla de Negocio (Player > 1): Un equipo necesita más de un jugador (> 1) para considerarse válido y poder competir en un partido.

Cada equipo posee su propia entidad Profile con estadísticas y biografía.

Gestión de Partidos (Game) y Lugares (Place):

Los jugadores/equipos pueden ejecutar Create o Join sobre un Game.

Regla de Negocio (Times 2): Un partido se disputa entre 2 equipos (o consta de 2 turnos/tiempos definidos).

Regla de Negocio (Place → 1 Game): Cada escenario deportivo (Place) solo puede albergar 1 partido activo a la vez para evitar cruces de horarios.

Cada partido cuenta con su propio Profile informativo.

🗄️ Modelo de Datos (MongoDB)

La base de datos NoSQL en MongoDB (sports_match_db) está estructurada en 4 colecciones principales con documentos embebidos para los perfiles (Profile):

// Colección: players
{
  "_id": "ObjectId",
  "username": "CarlosGoleador",
  "email": "jugador@demo.com",
  "password": "sha256_hashed_password",
  "position": "Delantero",
  "available_time": 90,
  "team_ids": ["ObjectId_Team"],
  "profile": {
    "bio": "Jugador activo",
    "avatar_url": "...",
    "stats": { "matches_played": 14, "wins": 9, "mvp": 2 }
  }
}

// Colección: teams
{
  "_id": "ObjectId",
  "name": "Atlético Python",
  "sport": "Fútbol 5",
  "captain_id": "ObjectId_Player",
  "player_ids": ["ObjectId_Player_1", "ObjectId_Player_2"],
  "is_valid_for_game": true,
  "profile": { "bio": "Equipo táctico", "stats": { "wins": 12 } }
}

// Colección: games
{
  "_id": "ObjectId",
  "title": "Copa Nocturna",
  "place_id": "ObjectId_Place",
  "teams": ["ObjectId_Team_A", "ObjectId_Team_B"],
  "players": ["ObjectId_Player_1"],
  "status": "ready",
  "profile": { "bio": "Partido en Cancha El Poblado" }
}

// Colección: places
{
  "_id": "ObjectId",
  "name": "Cancha Sintética El Poblado",
  "address": "Cra 43A #10",
  "capacity": 22,
  "is_occupied": true,
  "current_game_id": "ObjectId_Game"
}


🛠️ Tecnologías Utilizadas

Backend (Python)

Python 3.10+: Lenguaje principal del servidor.

FastAPI: Framework web moderno y de alto rendimiento para construir APIs RESTful con validación automática.

Pydantic: Definición de esquemas de datos, validaciones de reglas de negocio y serialización JSON.

Motor (AsyncIO MongoDB Driver): Driver asíncrono oficial para conectar Python con MongoDB sin bloquear el hilo de ejecución.

Base de Datos

MongoDB: Base de datos orientada a documentos ideal para almacenar entidades flexibles y subdocumentos embebidos como Profile dentro de Player, Team y Game.

Frontend (React)

React 18+: Biblioteca de interfaz de usuario basada en componentes y manejo de estado con Hooks (useState).

Tailwind CSS: Framework de utilidades CSS para un diseño responsivo, moderno y oscuro (Dark Mode).

Lucide React: Librería de iconografía limpia para representar jugadores, equipos, trofeos y ubicaciones.

🚀 Guía de Ejecución Local

1. Levantar MongoDB

Asegúrate de tener una instancia local de MongoDB corriendo en el puerto por defecto (mongodb://localhost:27017) o mediante Docker:

docker run -d -p 27017:27017 --name mongodb mongo:latest


2. Ejecutar el Backend (Python / FastAPI)

Instala las dependencias y arranca el servidor:

pip install fastapi uvicorn motor pydantic[email]
uvicorn backend_app:app --reload


La documentación interactiva (Swagger UI) estará disponible en: http://localhost:8000/docs

3. Ejecutar el Frontend (React)

En un proyecto de React (Vite o Create React App) con Tailwind CSS y lucide-react instalados:

npm install lucide-react
npm run dev
