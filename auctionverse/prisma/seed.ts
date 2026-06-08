import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const IPL_TEAMS = [
  { name: "Mumbai Indians", shortName: "MI", color: "#004BA0" },
  { name: "Chennai Super Kings", shortName: "CSK", color: "#FDD835" },
  { name: "Royal Challengers Bengaluru", shortName: "RCB", color: "#EF1B23" },
  { name: "Kolkata Knight Riders", shortName: "KKR", color: "#3A225D" },
  { name: "Delhi Capitals", shortName: "DC", color: "#0078BC" },
  { name: "Punjab Kings", shortName: "PBKS", color: "#DD1F2D" },
  { name: "Rajasthan Royals", shortName: "RR", color: "#EA1A85" },
  { name: "Sunrisers Hyderabad", shortName: "SRH", color: "#FF8220" },
  { name: "Gujarat Titans", shortName: "GT", color: "#1B4D73" },
  { name: "Lucknow Super Giants", shortName: "LSG", color: "#A51C55" },
];

async function main() {
  console.log("Seeding database...");

  const league = await prisma.league.upsert({
    where: { id: "ipl" },
    update: {},
    create: { id: "ipl", name: "Indian Premier League", country: "India" },
  });

  for (const team of IPL_TEAMS) {
    await prisma.franchise.upsert({
      where: { shortName_leagueId: { shortName: team.shortName, leagueId: league.id } },
      update: { name: team.name, color: team.color },
      create: { ...team, leagueId: league.id },
    });
  }

  const samplePlayers = [
    { name: "Virat Kohli", role: "batsman", nationality: "India", basePrice: 20000000 },
    { name: "MS Dhoni", role: "wicketkeeper", nationality: "India", basePrice: 15000000 },
    { name: "Rohit Sharma", role: "batsman", nationality: "India", basePrice: 20000000 },
    { name: "Jasprit Bumrah", role: "bowler", nationality: "India", basePrice: 18000000 },
    { name: "Rashid Khan", role: "all-rounder", nationality: "Afghanistan", basePrice: 15000000 },
    { name: "Pat Cummins", role: "bowler", nationality: "Australia", basePrice: 20000000 },
    { name: "KL Rahul", role: "batsman", nationality: "India", basePrice: 17000000 },
    { name: "Ravindra Jadeja", role: "all-rounder", nationality: "India", basePrice: 16000000 },
    { name: "Jos Buttler", role: "wicketkeeper", nationality: "England", basePrice: 15000000 },
    { name: "Kagiso Rabada", role: "bowler", nationality: "South Africa", basePrice: 14000000 },
    { name: "Shubman Gill", role: "batsman", nationality: "India", basePrice: 16000000 },
    { name: "Jasprit Bumrah", role: "bowler", nationality: "India", basePrice: 18000000 },
    { name: "Andre Russell", role: "all-rounder", nationality: "West Indies", basePrice: 15000000 },
    { name: "Suryakumar Yadav", role: "batsman", nationality: "India", basePrice: 14000000 },
    { name: "Ravichandran Ashwin", role: "all-rounder", nationality: "India", basePrice: 12000000 },
    { name: "David Warner", role: "batsman", nationality: "Australia", basePrice: 15000000 },
    { name: "Trent Boult", role: "bowler", nationality: "New Zealand", basePrice: 12000000 },
    { name: "Rishabh Pant", role: "wicketkeeper", nationality: "India", basePrice: 16000000 },
    { name: "Hardik Pandya", role: "all-rounder", nationality: "India", basePrice: 15000000 },
    { name: "Yuzvendra Chahal", role: "bowler", nationality: "India", basePrice: 10000000 },
    { name: "AB de Villiers", role: "batsman", nationality: "South Africa", basePrice: 20000000 },
    { name: "Chris Gayle", role: "batsman", nationality: "West Indies", basePrice: 15000000 },
    { name: "Shane Watson", role: "all-rounder", nationality: "Australia", basePrice: 15000000 },
    { name: "Lasith Malinga", role: "bowler", nationality: "Sri Lanka", basePrice: 12000000 },
    { name: "Sunil Narine", role: "all-rounder", nationality: "West Indies", basePrice: 12000000 },
    { name: "Ben Stokes", role: "all-rounder", nationality: "England", basePrice: 16000000 },
    { name: "Jofra Archer", role: "bowler", nationality: "England", basePrice: 14000000 },
    { name: "Sanju Samson", role: "wicketkeeper", nationality: "India", basePrice: 12000000 },
    { name: "Shreyas Iyer", role: "batsman", nationality: "India", basePrice: 14000000 },
    { name: "Axar Patel", role: "all-rounder", nationality: "India", basePrice: 11000000 },
  ];

  for (const player of samplePlayers) {
    const existing = await prisma.player.findFirst({
      where: { name: player.name, nationality: player.nationality },
    });

    if (!existing) {
      const created = await prisma.player.create({ data: player });

      await prisma.playerCareerStats.create({
        data: {
          playerId: created.id,
          matches: Math.floor(Math.random() * 200) + 50,
          innings: Math.floor(Math.random() * 180) + 40,
          runs: Math.floor(Math.random() * 8000) + 500,
          ballsFaced: Math.floor(Math.random() * 6000) + 400,
          fours: Math.floor(Math.random() * 800) + 50,
          sixes: Math.floor(Math.random() * 300) + 20,
          notOuts: Math.floor(Math.random() * 30) + 5,
          highestScore: Math.floor(Math.random() * 150) + 50,
          average: Math.random() * 40 + 20,
          strikeRate: Math.random() * 50 + 100,
          wickets: Math.floor(Math.random() * 300) + 10,
          ballsBowled: Math.floor(Math.random() * 5000) + 200,
          runsConceded: Math.floor(Math.random() * 6000) + 300,
          maidens: Math.floor(Math.random() * 50) + 5,
          economy: Math.random() * 4 + 6,
          bowlingStrikeRate: Math.random() * 10 + 15,
          bowlingAverage: Math.random() * 10 + 20,
          catches: Math.floor(Math.random() * 100) + 10,
          stumpings: Math.floor(Math.random() * 30) + 2,
          fiveWickets: Math.floor(Math.random() * 5) + 1,
          battingRating: Math.random() * 40 + 40,
          bowlingRating: Math.random() * 40 + 30,
          fieldingRating: Math.random() * 30 + 50,
          overallRating: Math.random() * 30 + 50,
        },
      });
    }
  }

  console.log("Seed completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
