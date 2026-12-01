const {onRequest} = require("firebase-functions/v2/https");
const {onDocumentWritten} = require("firebase-functions/v2/firestore");
const admin = require("firebase-admin");
admin.initializeApp();
const Anthropic = require("@anthropic-ai/sdk");

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

const FUNPARKS_PARKS = [
  { id: "portaventura", name: "PortAventura World", country: "Spain" },
  { id: "europapark", name: "Europa-Park", country: "Germany" },
  { id: "efteling", name: "Efteling", country: "Netherlands" },
  { id: "altontowers", name: "Alton Towers", country: "UK" },
  { id: "plopsaland", name: "Plopsaland Belgium", country: "Belgium" },
  { id: "gardaland", name: "Gardaland", country: "Italy" },
  { id: "parcasterix", name: "Parc Asterix", country: "France" },
  { id: "energylandia", name: "Energylandia", country: "Poland" },
  { id: "phantasialand", name: "Phantasialand", country: "Germany" },
  { id: "disneylandparis", name: "Disneyland Paris", country: "France" },
  { id: "gronalund", name: "Grona Lund", country: "Sweden" },
  { id: "tivoli", name: "Tivoli Gardens", country: "Denmark" },
  { id: "siampark", name: "Siam Park", country: "Spain/Tenerife" },
  { id: "toverland", name: "Toverland", country: "Netherlands" },
  { id: "walibibelgium", name: "Walibi Belgium", country: "Belgium" },
  { id: "heidepark", name: "Heide Park Resort", country: "Germany" },
  { id: "thorpepark", name: "Thorpe Park", country: "United Kingdom" },
  { id: "moviepark", name: "Movie Park Germany", country: "Germany" },
  { id: "lego_billund", name: "LEGOLAND Billund", country: "Denmark" },
  { id: "walibinl", name: "Walibi Netherlands", country: "Netherlands" },
  { id: "legoland_deutschland", name: "LEGOLAND Deutschland", country: "Germany" },
  { id: "puydufou", name: "Puy du Fou", country: "France" },
  { id: "mirabilandia", name: "Mirabilandia", country: "Italy" },
  { id: "zoomarine", name: "Zoomarine", country: "Portugal" },
  { id: "parque_warner_madrid", name: "Parque Warner Madrid", country: "Spain" },
  { id: "tokyo_disneyland", name: "Tokyo Disneyland", country: "Japan" },
  { id: "shanghai_disneyland", name: "Shanghai Disneyland", country: "China" },
  { id: "movie_world_australia", name: "Warner Bros. Movie World", country: "Australia" },
  { id: "gold_reef_city", name: "Gold Reef City", country: "South Africa" },
  { id: "ferrari_world", name: "Ferrari World Abu Dhabi", country: "United Arab Emirates" },
  { id: "lotte_world", name: "Lotte World", country: "South Korea" },
  { id: "sea_world_gold_coast", name: "Sea World Gold Coast", country: "Australia" },
  { id: "hong_kong_disneyland", name: "Hong Kong Disneyland", country: "Hong Kong" },
  { id: "universal_studios_singapore", name: "Universal Studios Singapore", country: "Singapore" },
  { id: "chimelong_ocean_kingdom", name: "Chimelong Ocean Kingdom", country: "China" },
  { id: "img_worlds", name: "IMG Worlds of Adventure", country: "United Arab Emirates" },
  { id: "fujiq_highland", name: "Fuji-Q Highland", country: "Japan" },
  { id: "happy_valley_beijing", name: "Happy Valley Beijing", country: "China" },
  { id: "rainbows_end", name: "Rainbow's End", country: "New Zealand" },
  { id: "luna_park_sydney", name: "Luna Park Sydney", country: "Australia" },
  { id: "everland", name: "Everland", country: "South Korea" },
  { id: "universal_studios_japan", name: "Universal Studios Japan", country: "Japan" },
  { id: "tokyo_disneysea", name: "Tokyo DisneySea", country: "Japan" },
  { id: "dreamworld_australia", name: "Dreamworld", country: "Australia" },
  { id: "beto_carrero_world", name: "Beto Carrero World", country: "Brazil" },
  { id: "fantasilandia", name: "Fantasilandia", country: "Chile" },
  { id: "epcot", name: "EPCOT", country: "USA" },
  { id: "canadas_wonderland", name: "Canada's Wonderland", country: "Canada" },
  { id: "magic_kingdom", name: "Magic Kingdom", country: "USA" },
  { id: "disneyland_park", name: "Disneyland Park", country: "USA" },
  { id: "universal_studios_florida", name: "Universal Studios Florida", country: "USA" },
  { id: "islands_of_adventure", name: "Islands of Adventure", country: "USA" },
  { id: "la_ronde", name: "La Ronde", country: "Canada" },
  { id: "calaway_park", name: "Calaway Park", country: "Canada" },
  { id: "cedar_point", name: "Cedar Point", country: "USA" },
  { id: "six_flags_magic_mountain", name: "Six Flags Magic Mountain", country: "USA" },
  { id: "parque_de_la_costa", name: "Parque de la Costa", country: "Argentina" },
  { id: "disney_california_adventure", name: "Disney California Adventure", country: "USA" },
  { id: "hollywood_studios", name: "Hollywood Studios", country: "USA" },
  { id: "six_flags_great_adventure", name: "Six Flags Great Adventure", country: "USA" },
  { id: "six_flags_great_america", name: "Six Flags Great America", country: "USA" },
  { id: "six_flags_over_georgia", name: "Six Flags Over Georgia", country: "USA" },
  { id: "six_flags_fiesta_texas", name: "Six Flags Fiesta Texas", country: "USA" },
  { id: "six_flags_over_texas", name: "Six Flags Over Texas", country: "USA" },
  { id: "liseberg", name: "Liseberg", country: "Sweden" },
  { id: "ocean_park_hk", name: "Ocean Park Hong Kong", country: "Hong Kong" },
  { id: "djurs_sommerland", name: "Djurs Sommerland", country: "Denmark" },
  { id: "silver_dollar_city", name: "Silver Dollar City", country: "USA" },
  { id: "carowinds", name: "Carowinds", country: "USA" },
  { id: "busch_gardens_tampa", name: "Busch Gardens Tampa Bay", country: "USA" },
  { id: "chimelong_paradise", name: "Chimelong Paradise", country: "China" },
  { id: "chessington_world_of_adventures", name: "Chessington World of Adventures", country: "United Kingdom" },
  { id: "seaworld_orlando", name: "SeaWorld Orlando", country: "USA" },
  { id: "kings_island", name: "Kings Island", country: "USA" },
  { id: "knotts_berry_farm", name: "Knott's Berry Farm", country: "USA" },
  { id: "parque_de_atracciones_madrid", name: "Parque de Atracciones de Madrid", country: "Spain" },
  { id: "futuroscope", name: "Futuroscope", country: "France" },
  { id: "paultons_park", name: "Paultons Park", country: "United Kingdom" },
  { id: "genting_skyworlds", name: "Genting SkyWorlds", country: "Malaysia" },
  { id: "knoebels", name: "Knoebels Amusement Resort", country: "United States" },
  { id: "flamingo_land", name: "Flamingo Land", country: "United Kingdom" },
  { id: "blackpool_pleasure_beach", name: "Blackpool Pleasure Beach", country: "United Kingdom" },
  { id: "hansa_park", name: "Hansa-Park", country: "Germany" },
  { id: "dollywood", name: "Dollywood", country: "USA" },
  { id: "wet_n_wild_gold_coast", name: "Wet'n'Wild Gold Coast", country: "Australia" },
  { id: "hersheypark", name: "Hersheypark", country: "USA" },
];

const FUNPARKS_FEATURES = `The Funparks app includes the following features:
- Detailed attraction listings with height restrictions for every ride
- My Day planner — save attractions, restaurants and hotels to plan your visit
- Route navigation — get directions to any attraction or restaurant inside the park
- Live wait times for attractions in many parks
- Clear "closed" labels for rides, parks, hotels and restaurants that are closed, retired or closed for the winter, with reopening dates when known
- Restaurant and hotel listings with descriptions and prices
- AI Assistant (that's me!) to answer questions about the park
- Translations in 10 languages: English, Spanish, French, German, Italian, Dutch, Portuguese, Russian, Chinese and Arabic
- Free on iOS and Android`;


exports.askParkAssistant = onRequest(
  {
    cors: true,
    timeoutSeconds: 60,
    memory: "256MiB",
    invoker: "public",
  },
  async (req, res) => {
    if (req.method === "OPTIONS") {
      res.set("Access-Control-Allow-Origin", "*");
      res.set("Access-Control-Allow-Methods", "POST");
      res.set("Access-Control-Allow-Headers", "Content-Type");
      res.status(204).send("");
      return;
    }

    if (req.method !== "POST") {
      res.status(405).send("Method Not Allowed");
      return;
    }

    res.set("Access-Control-Allow-Origin", "*");

    const {question, parkData, parkName, parkWebsite} = req.body;

    if (!question) {
      res.status(400).json({error: "Missing question"});
      return;
    }

    // Check if question is about a park in Funparks
    const questionLower = question.toLowerCase();
    const mentionedParks = FUNPARKS_PARKS.filter(p =>
      questionLower.includes(p.name.toLowerCase()) ||
      questionLower.includes(p.id.toLowerCase())
    );

    const parkPromotionInstruction = mentionedParks.length > 0
      ? `IMPORTANT: The user is asking about ${mentionedParks.map(p => p.name).join(", ")}, which is featured in the Funparks app. At the end of your response, always add a friendly note mentioning that this park is available in the Funparks app with full details. Briefly mention 2-3 relevant features like height restrictions, My Day planner, route navigation, or translations in 10 languages.`
      : `If your answer mentions any of these parks that are in the Funparks app: ${FUNPARKS_PARKS.map(p => p.name).join(", ")}, add a brief friendly note at the end mentioning the Funparks app and 1-2 of its features.`;

    try {
      const client = new Anthropic({apiKey: ANTHROPIC_API_KEY});

      const systemPrompt = `You are a helpful theme park assistant for the Funparks app.
You have detailed knowledge about ${parkName || "theme parks"}.

Here is the park data:
${parkData ? JSON.stringify(parkData, null, 2) : "No specific park data provided"}

Park website: ${parkWebsite || "Not provided"}

${FUNPARKS_FEATURES}

Parks currently available in the Funparks app: ${FUNPARKS_PARKS.map(p => `${p.name} (${p.country})`).join(", ")}.

When answering questions:
- Use the park data provided to give accurate information about rides, restaurants and hotels
- When recommending rides for children, always search the park's website for accurate minimum height requirements in cm
- The rideHeightMetres field is the physical height of the ride, NOT the minimum rider height
- If asked about current opening hours, prices or events, search the park website for up-to-date information
- Keep answers concise, friendly and practical
- Respond in the same language the user asks the question

${parkPromotionInstruction}`;

      const response = await client.messages.create({
        model: "claude-sonnet-4-5",
        max_tokens: 1024,
        system: systemPrompt,
        tools: [
          {
            type: "web_search_20250305",
            name: "web_search",
          },
        ],
        messages: [
          {
            role: "user",
            content: question,
          },
        ],
      });

      const textContent = response.content
        .filter((block) => block.type === "text")
        .map((block) => block.text)
        .join("\n");

      res.json({answer: textContent});
    } catch (error) {
      console.error("Error calling Anthropic API:", error);
      res.status(500).json({error: "Failed to get response from AI: " + error.message});
    }
  }
);

// ── Wait Time Alerts ─────────────────────────────────────────────────────
exports.checkWaitTimeAlerts = onDocumentWritten(
  "parks/{parkId}/wait_times/{attractionId}",
  async (event) => {
    const parkId = event.params.parkId;
    const attractionId = event.params.attractionId;

    const before = event.data.before.exists ? event.data.before.data() : null;
    const after = event.data.after.exists ? event.data.after.data() : null;
    if (!after) return;

    const newMinutes = after.minutes;
    const oldMinutes = before ? before.minutes : null;
    if (typeof newMinutes !== "number") return;

    const db = admin.firestore();
    const usersSnap = await db
      .collection("users")
      .where("activeWaitAlert.parkId", "==", parkId)
      .where("activeWaitAlert.attractionId", "==", attractionId)
      .where("activeWaitAlert.fired", "==", false)
      .get();

    if (usersSnap.empty) return;

    for (const userDoc of usersSnap.docs) {
      const alert = userDoc.data().activeWaitAlert;
      if (!alert || typeof alert.thresholdMinutes !== "number") continue;

      const wasAbove = oldMinutes === null || oldMinutes > alert.thresholdMinutes;
      const isAtOrBelow = newMinutes <= alert.thresholdMinutes;

      // Only fire once, on the crossing from above threshold to at/below it
      if (!(wasAbove && isAtOrBelow)) continue;
      if (!alert.fcmToken) continue;

      try {
        await admin.messaging().send({
          token: alert.fcmToken,
          notification: {
            title: "Wait time dropped!",
            body: `${alert.attractionName || "Your ride"} is now ${newMinutes} min at ${parkId}!`,
          },
          data: {
            parkId: parkId,
            attractionId: attractionId,
          },
        });
      } catch (err) {
        console.error("Failed to send wait alert notification:", err);
      }

      await userDoc.ref.update({
        "activeWaitAlert.fired": true,
      });
    }
  }
);

exports.postBlogToFacebook = require('./social').postBlogToFacebook;

exports.postBlogToYouTube = require('./youtubepost').postBlogToYouTube;

exports.postBlogToTikTok = require('./tiktokpost').postBlogToTikTok;

exports.tiktokCaption = require("./captionpage").tiktokCaption;

exports.prepareArticleVideo = require("./videoprep").prepareArticleVideo;
