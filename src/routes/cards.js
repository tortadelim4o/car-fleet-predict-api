export async function cardsRoutes(fastify, options) {
  const { cardsService } = options;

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
    "/cards",
    {
      schema: {
        response: {
          200: {
            type: "object",
            properties: {
              total_novos_clientes_6_meses: { type: "number" },
              demanda_alugueis_total: { type: "number" },
              taxa_ocupacao_prevista: { type: "number" },
              rmse_previsao: { type: "number" },
              nivel_confianca: { type: "string" },
              receita_mensal_media: { type: "number" },
              custos_manutencao_media: { type: "number" },
              margem_operacional_prevista: { type: "number" },
            },
            required: [
              "total_novos_clientes_6_meses",
              "demanda_alugueis_total",
              "taxa_ocupacao_prevista",
              "rmse_previsao",
              "nivel_confianca",
              "receita_mensal_media",
              "custos_manutencao_media",
              "margem_operacional_prevista",
            ],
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
        const cards = await cardsService.generateCards();
        return cards;
      } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({
          error: "Erro interno do servidor ao gerar métricas dos cards",
        });
      }
    }
  );
}
