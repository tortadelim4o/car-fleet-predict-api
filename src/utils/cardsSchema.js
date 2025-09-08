export const createCardsSchema = () => ({
  type: "object",
  properties: {
    total_novos_clientes_6_meses: { type: "number" },
    demanda_alugueis_total: { type: "number" },
    taxa_ocupacao_prevista: { type: "number", minimum: 0, maximum: 1 },
    rmse_previsao: { type: "number" },
    nivel_confianca: { type: "string", enum: ["alta", "media", "baixa"] },
    receita_mensal_media: { type: "number" },
    custos_manutencao_media: { type: "number" },
    margem_operacional_prevista: { type: "number", minimum: 0, maximum: 1 },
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
  additionalProperties: false,
});
