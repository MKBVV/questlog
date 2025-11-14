# questlog

dungeons and dragons campaign management api built with express and mongodb

deployed on render

developed using node.js visual studio code terminal and bash

## features

- user authentication with session management
- campaign creation and management
- character creation with race and class selection
- quest tracking for campaigns
- dice rolling with standard notation
- fantasy name generator
- dnd 5e api integration for spells monsters rules and equipment

## prerequisites

### node.js version 18 or higher

**windows**

- download lts version from https://nodejs.org
- run installer with default settings
- restart terminal
- verify with `node --version` and `npm --version`

**mac**

- download lts version from https://nodejs.org
- run installer with default settings
- restart terminal
- verify with `node --version` and `npm --version`

### mongodb database

**mongodb atlas cloud**

- go to https://www.mongodb.com/cloud/atlas
- create free account
- create new cluster with free tier
- wait for deployment
- click connect and add ip address or use 0.0.0.0/0
- create database user with username and password
- select connect your application
- copy connection string `mongodb+srv://username:password@cluster.mongodb.net/`
- replace `<password>` with actual password
- add database name `mongodb+srv://username:password@cluster.mongodb.net/questlog`

**local mongodb**

windows

- download from https://www.mongodb.com/try/download/community
- run installer with complete installation
- install as service
- connection string `mongodb://localhost:27017/questlog`

mac

- download from https://www.mongodb.com/try/download/community
- run installer with complete installation
- connection string `mongodb://localhost:27017/questlog`

### git

**windows**

- download from https://git-scm.com/download/win
- run installer with default settings
- restart terminal
- verify with `git --version`

**mac**

- usually pre-installed
- verify with `git --version`

## installation

### clone repository

```bash
git clone https://github.com/MatthewDent03/questlog.git
cd questlog
```

### install dependencies

```bash
npm install
```

### configure environment variables

create `.env` file in root directory

```
PORT=3000
MONGODB_URI=your_mongodb_connection_string
SESSION_SECRET=your_random_secret_key
NODE_ENV=development
```

replace `your_mongodb_connection_string` with mongodb connection string

replace `your_random_secret_key` with random string for session encryption

### configure test environment

create `.env.test` file in root directory

```
MONGODB_URI=your_test_mongodb_connection_string
SESSION_SECRET=test_secret_key
NODE_ENV=test
```

use separate test database

### seed database

optional step to populate with sample data

```bash
npm run seed
```

creates sample users campaigns characters and quests

### start server

development mode with auto restart

```bash
npm run dev
```

production mode

```bash
npm start
```

server starts on port specified in `.env` file

## api endpoints

### authentication

- `POST /api/auth/register` - register new user
- `POST /api/auth/login` - login with credentials
- `POST /api/auth/logout` - logout current user
- `GET /api/auth/me` - get current user info

### campaigns

- `GET /api/campaigns` - get all campaigns
- `POST /api/campaigns` - create campaign
- `GET /api/campaigns/:id` - get specific campaign
- `PATCH /api/campaigns/:id` - update campaign
- `DELETE /api/campaigns/:id` - delete campaign

### characters

- `GET /api/characters` - get all characters
- `POST /api/characters` - create character
- `GET /api/characters/:id` - get specific character
- `PATCH /api/characters/:id` - update character
- `DELETE /api/characters/:id` - delete character

### quests

- `GET /api/quests` - get all quests for campaign
- `POST /api/quests` - create quest
- `GET /api/quests/:id` - get specific quest
- `PATCH /api/quests/:id` - update quest
- `DELETE /api/quests/:id` - delete quest

### utilities

- `POST /api/dice/roll` - roll dice with notation like 2d6+3

example

```
POST http://localhost:3000/api/dice/roll
Content-Type: application/json

{
  "notation": "2d6+3"
}
```

- `GET /api/names` - generate fantasy character names

example

```
GET http://localhost:3000/api/names?race=elf&gender=female&count=3
```

- `GET /api/dnd/spells` - get dnd spell list

example

```
GET http://localhost:3000/api/dnd/spells
```

- `GET /api/dnd/spells/:index` - get specific spell details

example

```
GET http://localhost:3000/api/dnd/spells/fireball
```

- `GET /api/dnd/monsters` - get dnd monster list

example

```
GET http://localhost:3000/api/dnd/monsters
```

- `GET /api/dnd/monsters/:index` - get specific monster details

example

```
GET http://localhost:3000/api/dnd/monsters/ancient-red-dragon
```

- `GET /api/dnd/rules/:index` - get specific rule section

example

```
GET http://localhost:3000/api/dnd/rules/ability-checks
```

## testing

run all tests

```bash
npm test
```

run tests with watch mode

```bash
npm run test:watch
```

run tests with coverage report

```bash
npm run test:coverage
```

## code quality

check code formatting

```bash
npm run format:check
```

format code automatically

```bash
npm run format
```

## project structure

```
src/
  config/          - database configuration
  controllers/     - route handlers
  middleware/      - authentication error handling validation
  models/          - database schemas
  utils/           - helper functions
  app.js           - express application setup
  index.js         - server entry point
tests/
  integration/     - api endpoint tests
  unit/            - unit tests
```

## deployment

configured for render or similar platforms

set environment variables in hosting platform

uses PORT environment variable from host

## technologies

- express.js - web framework
- mongodb - database
- mongoose - mongodb object modeling
- bcrypt - password hashing
- express-session - session management
- express-validator - request validation
- axios - http client
- jest - testing framework
- supertest - http testing
