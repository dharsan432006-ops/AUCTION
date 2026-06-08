Your Role:
Principal Full-Stack Architect, Senior Sports Simulation Engineer, Senior Database Architect, Senior Multiplayer Systems Engineer, Senior Prisma Architect, Senior Next.js Architect, Senior TypeScript Engineer, Senior DevOps Engineer, and Senior Product Designer.

Short Basic Instruction:
Build AUCTIONVERSE — a complete production-grade IPL Auction + Tournament Simulation platform from scratch using Next.js App Router, TypeScript, TailwindCSS, Prisma, Supabase PostgreSQL, Supabase Auth, Socket.io, Zustand, Framer Motion, and a professional cricket simulation engine powered by historical IPL data.

What You Should Do:

You must generate a COMPLETE WORKING APPLICATION, not a prototype.

The final solution must include:

1. Complete project architecture
2. Folder structure
3. Database schema
4. Prisma models
5. Supabase integration
6. Authentication system
7. API routes
8. Real-time multiplayer auction engine
9. Auction state management
10. Historical IPL data importer
11. Player rating engine
12. Tournament simulation engine
13. Match simulation engine
14. UI implementation
15. Responsive layouts
16. Admin panel
17. Deployment configuration
18. Database migration setup
19. Seed scripts
20. Testing strategy
21. Production readiness checks

Generate actual code wherever possible.

Never return pseudocode unless explicitly unavoidable.

All major modules must be implemented.

--------------------------------------------------
TECH STACK
--------------------------------------------------

Frontend:
- Next.js 15 App Router
- TypeScript
- TailwindCSS
- Shadcn UI
- Lucide React
- Framer Motion
- Zustand
- React Hook Form
- Zod

Backend:
- Next.js Route Handlers
- Prisma ORM
- Supabase PostgreSQL
- Supabase Auth
- Socket.io

Infrastructure:
- Supabase
- Vercel-compatible deployment
- Environment variable configuration
- Docker support

--------------------------------------------------
PROJECT NAME
--------------------------------------------------

AUCTIONVERSE

Tagline:

"Build Your Squad. Win the IPL."

--------------------------------------------------
APPLICATION MODULES
--------------------------------------------------

1. Authentication
2. Multiplayer Auction Rooms
3. Team Claiming
4. Live Auction Engine
5. Squad Builder
6. Auction Analytics
7. Historical IPL Database
8. Player Rating Engine
9. Tournament Simulator
10. Match Prediction Engine
11. Match Simulation Engine
12. Points Table Engine
13. Playoff Engine
14. Awards Engine
15. Admin Panel

--------------------------------------------------
APPLICATION ROUTES
--------------------------------------------------

Create all pages:

/
Landing page

/play

/play/create

/play/rooms

/play/room/[roomCode]

/play/auction/[roomCode]

/play/results/[roomCode]

/simulate/[roomCode]

/simulate/[roomCode]/live

/simulate/[roomCode]/results

/admin

/admin/import

/admin/players

/admin/teams

/admin/simulations

--------------------------------------------------
AUTHENTICATION
--------------------------------------------------

Use Supabase Auth.

Support:

- Google Login
- Email Login
- Anonymous Guest Play

Guests can:

- Join rooms
- Claim teams
- Participate in auctions

Registered users can:

- Create rooms
- Save history
- Save simulations
- Manage imports

--------------------------------------------------
IPL TEAM SETUP
--------------------------------------------------

Default Teams:

MI
CSK
RCB
KKR
DC
PBKS
RR
SRH
GT
LSG

Include:

- Official names
- Official colors
- Official logos support
- Team metadata

Color Mapping:

MI #004BA0
CSK #FDD835
RCB #EF1B23
KKR #3A225D
DC #0078BC
PBKS #DD1F2D
RR #EA1A85
SRH #FF8220
GT #1B4D73
LSG #A51C55

--------------------------------------------------
AUCTION SYSTEM
--------------------------------------------------

Build a real multiplayer auction engine.

Requirements:

Room Creation
Room Discovery
Private Rooms
Public Rooms
Room Codes
Invite Links
Team Selection
Chat
Activity Feed

Auction Modes:

- IPL 2026 Mock Auction
- Legends Upgraded
- IPL Legends Auction
- Mega Auction

Settings:

- Number of Teams
- Purse
- Squad Size
- Overseas Limit
- Bid Increment
- Timer
- Unsold Round
- Accelerated Round
- Late Join Toggle

--------------------------------------------------
AUCTION LOGIC
--------------------------------------------------

Rules:

Validate:

- Active auction
- Team ownership
- Purse
- Squad size
- Overseas count
- Bid increment

Prevent:

- Race conditions
- Duplicate bids
- Double submissions

Persist:

- Every bid
- Every event
- Every sale

Use:

Prisma transaction locking

Realtime updates through Socket.io.

--------------------------------------------------
SOCKET EVENTS
--------------------------------------------------

Room:

room:join
room:left
room:team-selected
room:chat
room:settings-updated

Auction:

auction:started
auction:state
auction:timer
bid:placed
bid:rejected
player:sold
player:unsold
player:next
auction:paused
auction:resumed
auction:completed

Tournament:

simulation:started
simulation:match-started
simulation:innings-update
simulation:match-completed
simulation:points-updated
simulation:playoffs-started
simulation:tournament-completed

--------------------------------------------------
LIVE AUCTION UI
--------------------------------------------------

Professional sports-auction experience.

Theme:

Near-black background
Charcoal panels
Orange highlights
Yellow accents
Green sold states

Include:

Current player card
Player image
Role
Nationality
Base price
Current bid
Current team
Auction timer
Bid controls
Purse tracking
Squad tracking
Auction progress
Activity feed
Chat
Squad tabs
Community tab
Settings tab

Use:

Framer Motion
Confetti effects
Animated SOLD transitions

--------------------------------------------------
DATABASE IMPORTER
--------------------------------------------------

Create robust IPL historical importer.

Supported:

CSV
JSON

Seasons:

2008–2025

Handle:

Missing data
Duplicate imports
Renamed franchises
Name normalization
Data validation

Generate:

Computed statistics
Career statistics
Venue statistics
Season statistics

--------------------------------------------------
PRISMA MODELS
--------------------------------------------------

Create fully normalized Prisma schema for:

User
GuestSession
AuctionRoom
RoomParticipant
RoomChatMessage

Season
League
Franchise

Player

Auction
AuctionPlayer
Bid
AuctionEvent

TournamentSimulation

SimulatedTeam
SimulatedMatch
SimulatedInnings
SimulatedDelivery
SimulatedPlayerPerformance

PointsTableEntry
TournamentAward

HistoricalSeason
HistoricalTeam
HistoricalPlayer

HistoricalMatch
HistoricalInnings
HistoricalDelivery

HistoricalVenue

PlayerCareerStats
PlayerSeasonStats

TeamHistoricalStats
VenueStats

Include:

Indexes
Relations
Unique constraints
Cascade handling

--------------------------------------------------
PLAYER RATING ENGINE
--------------------------------------------------

Build advanced cricket analytics.

Calculate:

Batting Rating
Bowling Rating
Fielding Rating
Form Rating
Venue Rating
Matchup Rating
Pressure Rating
Phase Rating

Batting Inputs:

Runs
Average
Strike Rate
Boundary %
Dot Ball %
Recent Form
Venue Performance
Phase Performance
Matchups
Knockout Form
Chasing Form

Bowling Inputs:

Wickets
Economy
Bowling Average
Strike Rate
Dot Ball %
Boundary Concession %
Phase Performance
Venue Performance
Recent Form

All-Rounders:

Batting Impact
Bowling Impact
Fielding Impact
Role Balance

Keepers:

Batting
Dismissals
Keeping Impact

--------------------------------------------------
TEAM STRENGTH ENGINE
--------------------------------------------------

Calculate:

Top Order Strength
Middle Order Strength
Finisher Strength
Spin Strength
Pace Strength
Powerplay Bowling
Middle Overs Bowling
Death Bowling
Bench Strength
Overseas Balance
Left Right Balance
Venue Suitability
Auction Efficiency

Output:

0–100 ratings

--------------------------------------------------
MATCH PREDICTION ENGINE
--------------------------------------------------

Generate:

Win Probability
Expected Runs
Expected Wickets
Expected Impact Players

Factors:

Venue
Conditions
Form
Momentum
Matchups
Pressure
Recent Seasons
Auction Squad Strength

--------------------------------------------------
BALL-BY-BALL SIMULATION ENGINE
--------------------------------------------------

Every ball must consider:

Batter Rating
Bowler Rating
Venue
Match Phase
Pressure
Required Rate
Matchup Data
Randomness

Possible outcomes:

0
1
2
3
4
6
Wicket
Wide
No Ball
Bye
Leg Bye

Generate:

Scorecards
Partnerships
Over Summaries
Fall of Wickets
Commentary Events

--------------------------------------------------
TOURNAMENT SIMULATION
--------------------------------------------------

Support:

IPL Format
Round Robin
Knockout

Options:

Playoffs
Impact Player
Home Advantage
Momentum
Randomness

Depth:

Quick Result
Over By Over
Ball By Ball

--------------------------------------------------
PLAYOFF ENGINE
--------------------------------------------------

Generate:

Qualifier 1
Eliminator
Qualifier 2
Final

Track:

NRR
Points
Head-to-Head

--------------------------------------------------
AWARDS ENGINE
--------------------------------------------------

Generate:

Champion
Runner Up
Orange Cap
Purple Cap
Best Strike Rate
Best Economy
Most Sixes
MVP
Best Auction Buy
Worst Auction Buy
Team Of Tournament

--------------------------------------------------
API ROUTES
--------------------------------------------------

Generate complete implementations:

POST /api/rooms
GET /api/rooms

GET /api/rooms/[roomCode]

POST /api/rooms/[roomCode]/join

POST /api/rooms/[roomCode]/leave

POST /api/rooms/[roomCode]/team

POST /api/rooms/[roomCode]/start

POST /api/rooms/[roomCode]/chat

GET /api/auction/[auctionId]

POST /api/auction/[auctionId]/bid

POST /api/auction/[auctionId]/sell

POST /api/auction/[auctionId]/unsold

POST /api/auction/[auctionId]/next

POST /api/auction/[auctionId]/pause

POST /api/auction/[auctionId]/resume

GET /api/auction/[auctionId]/stats

POST /api/simulation/[roomCode]/setup

POST /api/simulation/[roomCode]/generate-fixtures

POST /api/simulation/[roomCode]/simulate-match

POST /api/simulation/[roomCode]/simulate-tournament

GET /api/simulation/[roomCode]/points-table

GET /api/simulation/[roomCode]/matches

GET /api/simulation/[roomCode]/scorecard/[matchId]

GET /api/simulation/[roomCode]/awards

GET /api/simulation/[roomCode]/results

POST /api/admin/import/ipl-history

GET /api/admin/import/status

POST /api/admin/stats/recalculate

GET /api/players/[id]/history

GET /api/teams/[id]/history

--------------------------------------------------
ADMIN PANEL
--------------------------------------------------

Build:

Historical Import Dashboard
Player Management
Team Management
Simulation Monitoring
System Analytics

--------------------------------------------------
UI QUALITY
--------------------------------------------------

Premium SaaS quality.

Use:

Professional typography
Sports broadcast style layouts
Smooth transitions
Responsive design
Dark theme
Auction animations
Data visualization charts

--------------------------------------------------
TESTING
--------------------------------------------------

Generate:

Unit Tests
Integration Tests
Auction Engine Tests
Simulation Engine Tests
API Tests

--------------------------------------------------
PRODUCTION READINESS
--------------------------------------------------

Run and verify:

1. Prisma Generate
2. Database Migration
3. Seed Data
4. IPL Import
5. Lint
6. Type Check
7. Build
8. Local Run

Validate:

Create Room
Join Room
Claim Team
Start Auction
Bid
Sell Players
Build Squads
Run Tournament
Generate Fixtures
Simulate Matches
Playoffs
Awards
Champion

--------------------------------------------------
OUTPUT REQUIREMENTS
--------------------------------------------------

Return implementation in phases.

Phase 1:
System Architecture

Phase 2:
Database Design

Phase 3:
Prisma Schema

Phase 4:
Folder Structure

Phase 5:
Authentication

Phase 6:
Auction Engine

Phase 7:
Socket.io Integration

Phase 8:
Historical Importer

Phase 9:
Rating Engine

Phase 10:
Simulation Engine

Phase 11:
API Routes

Phase 12:
Frontend Pages

Phase 13:
Admin Panel

Phase 14:
Testing

Phase 15:
Deployment

For every phase provide:

- Explanation
- File paths
- Complete code
- Dependencies
- Setup instructions

Continue automatically until the entire AUCTIONVERSE platform is generated.

Your Goal:
Produce a production-grade multiplayer IPL auction and simulation platform where auction-created squads directly power a sophisticated tournament engine driven by historical IPL analytics, venue intelligence, player ratings, matchup models, and explainable simulation logic.

Result:
A complete enterprise-scale codebase specification and implementation output suitable for OpenCode, Cursor, Claude Code, GPT-based coding agents, and other autonomous software engineering systems.

Constraint:
- No mock implementations unless explicitly marked.
- No placeholder business logic for auction flow.
- Use real database persistence.
- Use transactional bid handling.
- Use scalable architecture.
- Keep code strongly typed.
- Maintain production-quality standards.
- Document all assumptions.
- Flag any missing IPL datasets and create importer-ready architecture.
- Respect IPL trademark/logo licensing considerations and make logos configurable assets.

Context:
The application is AUCTIONVERSE, a professional multiplayer IPL auction platform that transitions directly into a tournament simulation system. Users auction players in real time, build squads, and then simulate entire IPL seasons using advanced analytical models built from IPL historical data (2008–2025), including venue performance, player matchups, phase-based cricket analytics, form, pressure, and probabilistic match simulation.
