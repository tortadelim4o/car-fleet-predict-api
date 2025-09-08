export async function forecastRoutes(fastify, options) {
  const { forecastService } = options;

  fastify.addHook("preHandler", async (request, reply) => {
    try {
      const token = request.headers.authorization?.replace("Bearer ", "");

      if (!token) {
        return reply.status(401).send({
          error: "Token de acesso necessário",
        });
      }

      const decoded = fastify.jwt.verify(token);
      request.user = decoded;
    } catch (error) {
      return reply.status(401).send({
        error: "Token inválido ou expirado",
      });
    }
  });

  fastify.get(
    "/previsao",
    {
      schema: {
        response: {
          200: {
            type: "object",
            properties: {
              previsao_mensal: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    mes: { type: "string" },
                    novos_clientes_previstos: { type: "number" },
                    rmse_previsto: { type: "number" },
                    previsao: { type: "boolean" },
                  },
                  required: [
                    "mes",
                    "novos_clientes_previstos",
                    "rmse_previsto",
                    "previsao",
                  ],
                },
              },
              total_6_meses: { type: "number" },
              confianca: { type: "string" },
            },
          },
          500: {
            type: "object",
            properties: {
              error: { type: "string" },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const previsao = await forecastService.generateForecast();
        return previsao;
      } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({
          error: "Erro interno do servidor ao gerar previsão",
        });
      }
    }
  );
}
