# questlog design document

## project overview

questlog is a rest api for managing dungeons and dragons campaigns. built with express and mongodb it provides backend functionality for dungeon masters and players to organize campaigns characters and quests. core features include user authentication with role based access control campaign and character management quest tracking dice rolling fantasy name generation and integration with the dnd 5e api for spells monsters and rules.

## database design choices

mongodb was chosen for its flexibility with document structures and integration with node.js through mongoose. the nosql approach handles nested relationships between campaigns players and quests effectively while mongoose provides schema validation for data integrity.

### entity relationship diagram

```
┌─────────────────────┐
│       User          │
├─────────────────────┤
│ _id: ObjectId       │
│ username: String    │
│ email: String       │◄─────┐
│ passwordHash: String│      │
│ role: String        │      │ player (ref)
│ timestamps          │      │
└─────────────────────┘      │
         │                   │
         │ dm (ref)          │
         │                   │
         ▼                   │
┌─────────────────────┐      │
│     Campaign        │      │
├─────────────────────┤      │
│ _id: ObjectId       │      │
│ title: String       │      │
│ description: String │      │
│ dm: ObjectId        │      │
│ players: [ObjectId] │──────┘
│ quests: [ObjectId]  │──────┐
│ timestamps          │      │
└─────────────────────┘      │
         │                   │ campaign (ref)
         │ campaign (ref)    │
         │                   │
         ▼                   ▼
┌─────────────────────┐ ┌─────────────────────┐
│     Character       │ │       Quest         │
├─────────────────────┤ ├─────────────────────┤
│ _id: ObjectId       │ │ _id: ObjectId       │
│ name: String        │ │ title: String       │
│ class: String       │ │ description: String │
│ race: String        │ │ status: String      │
│ level: Number       │ │ campaign: ObjectId  │
│ player: ObjectId    │ │ timestamps          │
│ campaign: ObjectId  │ └─────────────────────┘
│ timestamps          │
└─────────────────────┘
```

the user model stores authentication credentials and role information. campaigns belong to a dm user and contain arrays of player users and quests. characters belong to both a player and a campaign. quests belong to campaigns. all models use objectid references for relationships and include timestamps.

## api design choices

the api follows rest principles with resource based urls and standard http methods. routes are organized by resource type with separate controllers for auth, campaigns, characters, quests, dice rolling, name generation and dnd content.

session based authentication uses bcrypt for password hashing and express-session with mongodb storage. users register and login to receive a session cookie used for subsequent authenticated requests. middleware validates sessions and enforces role based access control with requireAuth and requireRole functions.

express-validator handles input validation checking email format password strength required fields and objectid validity. all responses follow consistent json format with success data or error messages. the dnd controller proxies requests to the dnd 5e api using axios.

## security considerations

passwords are hashed using bcrypt with 10 salt rounds before storage and never stored in plaintext. password validation requires minimum 8 characters one uppercase letter and one number.

sessions are stored in mongodb via connect-mongo with httpOnly cookies and environment variable secrets. sessions expire after inactivity and secure flag is enabled to prevent cookie transmissions in production.

input validation uses express-validator to check email format password strength required fields objectid validity and enum values. this prevents injection attacks and invalid queries.

role based access control uses three roles: admin has full access, dm can create campaigns and quests, player can create characters. requireRole middleware enforces permissions.

environment variables store sensitive configuration like mongodb connection string session secret and port number. helmet middleware adds security headers and custom HttpError class prevents information leakage.

## extra mile feature

the fantasy name generator integration uses the fantasy-name-generator npm package to help players create character names. it supports all dnd races including elf dwarf human orc and halfling generating both first and last names. users can specify gender or get random selection and generate up to 20 names in a single request. this feature removes the creative block of naming characters and ensures names fit the fantasy theme.

## future improvements

expand character functionality with full stat tracking inventory management and spell books. add session scheduling with player availability and in game calendar. implement file uploads for maps and character portraits. add search and filtering capabilities with pagination. implement api rate limiting to prevent abuse.
