export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "NameDex API",
    version: "1.0.0",
    description:
      "REST API documentation for NameDex — 8-Bit Indonesian Name Rarity & Philosophy Scanner. Includes health check, name scanning (with database caching & Gemini AI), result retrieval by slug, and public leaderboard.",
  },
  servers: [
    {
      url: "/",
      description: "Current server",
    },
  ],
  tags: [
    { name: "System", description: "Health check and system status" },
    { name: "Scanner", description: "Name rarity calculation and AI philosophy analysis" },
    { name: "Leaderboard", description: "Hall of Fame public rankings" },
  ],
  paths: {
    "/api/health": {
      get: {
        tags: ["System"],
        summary: "Health check",
        description: "Checks API server status and PostgreSQL database connectivity via Prisma.",
        responses: {
          "200": {
            description: "Server is healthy",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/HealthResponse",
                },
              },
            },
          },
          "503": {
            description: "Database connection unavailable",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/HealthResponse",
                },
              },
            },
          },
        },
      },
    },
    "/api/scan": {
      post: {
        tags: ["Scanner"],
        summary: "Scan and analyze a full name",
        description:
          "Validates and normalizes the input name, checks ScanLog cache, calculates statistical rarity with Laplace Smoothing, and invokes Gemini API for etymology and philosophy.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ScanRequest",
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Scan completed (from cache or fresh AI analysis)",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ScanResult",
                },
              },
            },
          },
          "400": {
            description: "Invalid name input or profanity detected",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "429": {
            description: "Rate limit exceeded (max 15 scans/minute per IP)",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "500": {
            description: "Internal server error or missing Gemini API key",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/scan/{slug}": {
      get: {
        tags: ["Scanner"],
        summary: "Get saved scan result by slug",
        description: "Retrieves a previously scanned name entry from ScanLog using its URL slug.",
        parameters: [
          {
            name: "slug",
            in: "path",
            required: true,
            schema: { type: "string", example: "aji-kia-ramadhani" },
          },
        ],
        responses: {
          "200": {
            description: "Scan result found",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ScanResult" },
              },
            },
          },
          "404": {
            description: "Scan result not found",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/leaderboard": {
      get: {
        tags: ["Leaderboard"],
        summary: "Get public Hall of Fame leaderboard",
        description: "Returns public opt-in scanned names sorted by rarity score or scan count.",
        parameters: [
          {
            name: "sort",
            in: "query",
            required: false,
            schema: {
              type: "string",
              enum: ["rarest", "popular"],
              default: "rarest",
            },
          },
          {
            name: "limit",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 1, maximum: 50, default: 20 },
          },
        ],
        responses: {
          "200": {
            description: "List of public leaderboard entries",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/LeaderboardResponse" },
              },
            },
          },
        },
      },
    },
  },
  components: {
    schemas: {
      RarityTier: {
        type: "string",
        enum: ["COMMON", "UNCOMMON", "RARE", "EPIC", "LEGENDARY"],
      },
      HealthResponse: {
        type: "object",
        properties: {
          status: { type: "string", example: "ok" },
          database: { type: "string", enum: ["connected", "disconnected"] },
          timestamp: { type: "string", format: "date-time" },
          message: { type: "string" },
        },
      },
      ScanRequest: {
        type: "object",
        required: ["fullName"],
        properties: {
          fullName: {
            type: "string",
            minLength: 2,
            maxLength: 60,
            example: "Aji Kia Ramadhani",
          },
          isPublic: {
            type: "boolean",
            default: false,
          },
        },
      },
      WordStat: {
        type: "object",
        properties: {
          word: { type: "string", example: "Aji" },
          occurrenceCount: { type: "integer", example: 142 },
          rarityPercent: { type: "number", format: "float", example: 88.4 },
          malePercent: { type: "number", format: "float", example: 92.0 },
          femalePercent: { type: "number", format: "float", example: 8.0 },
        },
      },
      WordAnalysis: {
        type: "object",
        properties: {
          word: { type: "string", example: "Aji" },
          originTag: { type: "string", example: "Jawa / Sansekerta" },
          literalMeaning: { type: "string", example: "Raja, Mulia, Sakti" },
          philosophy: {
            type: "string",
            example: "Melambangkan kepemimpinan yang bijaksana dan wibawa luhur.",
          },
        },
      },
      ScanResult: {
        type: "object",
        properties: {
          id: { type: "string" },
          dexNumber: { type: "integer", example: 492 },
          slug: { type: "string", example: "aji-kia-ramadhani" },
          displayName: { type: "string", example: "Aji Kia Ramadhani" },
          rarityScore: { type: "number", format: "float", example: 94.2 },
          rarityTier: { $ref: "#/components/schemas/RarityTier" },
          wordStats: {
            type: "array",
            items: { $ref: "#/components/schemas/WordStat" },
          },
          aiAnalysis: {
            type: "object",
            properties: {
              words: {
                type: "array",
                items: { $ref: "#/components/schemas/WordAnalysis" },
              },
              grandPhilosophy: { type: "string" },
              rpgFlavorText: { type: "string" },
            },
          },
          isPublic: { type: "boolean" },
          scanCount: { type: "integer" },
          cached: { type: "boolean" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      LeaderboardResponse: {
        type: "object",
        properties: {
          sort: { type: "string", enum: ["rarest", "popular"] },
          total: { type: "integer" },
          items: {
            type: "array",
            items: {
              type: "object",
              properties: {
                dexNumber: { type: "integer" },
                slug: { type: "string" },
                displayName: { type: "string" },
                rarityScore: { type: "number" },
                rarityTier: { $ref: "#/components/schemas/RarityTier" },
                scanCount: { type: "integer" },
                createdAt: { type: "string", format: "date-time" },
              },
            },
          },
        },
      },
      ErrorResponse: {
        type: "object",
        properties: {
          error: { type: "string" },
          code: { type: "string" },
        },
      },
    },
  },
} as const;
