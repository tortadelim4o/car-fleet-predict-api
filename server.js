import Fastify from "fastify";
import env from "@fastify/env";
import jwt from "@fastify/jwt";
import { AuthService } from "./src/services/authService.js";
import { ForecastService } from "./src/services/forecastService.js";
import { CardsService } from "./src/services/cardsService.js";
import { authRoutes } from "./src/routes/auth.js";
import { forecastRoutes } from "./src/routes/forecast.js";
import { cardsRoutes } from "./src/routes/cards.js";

const envSchema = {
  type: "object",
  required: [
    "PORT",
    "HOST",
    "JWT_SECRET",
    "API_USER",
    "API_PASSWORD",
    "OPENAI_API_KEY",
  ],
  properties: {
    PORT: { type: "string", default: "3000" },
    HOST: { type: "string", default: "0.0.0.0" },
    JWT_SECRET: { type: "string" },
    API_USER: { type: "string" },
    API_PASSWORD: { type: "string" },
    OPENAI_API_KEY: { type: "string" },
  },
};

const fastify = Fastify({
  logger: {
    level: "info",
  },
});

await fastify.register(env, {
  schema: envSchema,
  dotenv: true,
});

await fastify.register(jwt, {
  secret: process.env.JWT_SECRET,
});

const authService = new AuthService(
  process.env.API_USER,
  process.env.API_PASSWORD
);

const forecastService = new ForecastService(process.env.OPENAI_API_KEY);
const cardsService = new CardsService(forecastService);

await fastify.register(authRoutes, { authService });
await fastify.register(forecastRoutes, { forecastService });
await fastify.register(cardsRoutes, { cardsService });

fastify.get("/health", async (request, reply) => {
  return { status: "ok", timestamp: new Date().toISOString() };
});

fastify.get("/", async (request, reply) => {
  return {
    message: "API de Previsão de Clientes com IA",
    version: "1.0.0",
    endpoints: {
      login: "POST /login",
      previsao: "GET /previsao (requer autenticação)",
      cards: "GET /cards (requer autenticação)",
      health: "GET /health",
    },
  };
});

const start = async () => {
  try {
    const port = parseInt(process.env.PORT) || 3000;
    const host = process.env.HOST || "0.0.0.0";

    await fastify.listen({ port, host });
    fastify.log.info(`Servidor rodando em http://${host}:${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
