export const createForecastSchema = (mesesAlvo) => ({
  type: "object",
  properties: {
    previsao_mensal: {
      type: "array",
      minItems: 6,
      maxItems: 6,
      items: {
        type: "object",
        properties: {
          mes: { type: "string", enum: mesesAlvo },
          novos_clientes_previstos: { type: "number" },
          rmse_previsto: { type: "number" },
        },
        required: ["mes", "novos_clientes_previstos", "rmse_previsto"],
        additionalProperties: false,
      },
    },
    total_6_meses: { type: "number" },
    confianca: { type: "string", enum: ["alta", "media", "baixa"] },
  },
  required: ["previsao_mensal", "total_6_meses", "confianca"],
  additionalProperties: false,
});
