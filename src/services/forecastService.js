import OpenAI from "openai";
import { carregarCSV, agregacaoMensal, proximos6Meses } from "../utils/csv.js";
import { carregarCache, salvarCache } from "../utils/cache.js";
import { createForecastSchema } from "../utils/schema.js";
import { createForecastPrompt } from "../prompts/forecast.js";

export class ForecastService {
  constructor(openaiApiKey) {
    this.client = new OpenAI({
      apiKey: openaiApiKey,
    });
  }

  async generateForecast() {
    const dados = carregarCSV("./data/input/frota_aluguel_predicao.csv");
    const mensal = agregacaoMensal(dados);
    const ultimoMes = mensal.at(-1)?.mes;
    const mesesAlvo = proximos6Meses(ultimoMes);

    const cacheData = carregarCache(mesesAlvo);
    let previsaoData;

    if (cacheData) {
      previsaoData = cacheData;
    } else {
      const input = createForecastPrompt(mensal, ultimoMes, mesesAlvo);
      const schema = createForecastSchema(mesesAlvo);

      const resp = await this.client.responses.create({
        model: "gpt-4o-mini",
        input,
        text: {
          format: {
            name: "forecast",
            type: "json_schema",
            schema: schema,
            json_schema: {
              strict: true,
            },
          },
        },
        max_output_tokens: 800,
        temperature: 0,
      });

      const out = resp.output_text ?? JSON.stringify(resp.output, null, 2);
      const json = JSON.parse(out);

      const ordemOk =
        JSON.stringify(json.previsao_mensal.map((x) => x.mes)) ===
        JSON.stringify(mesesAlvo);
      if (!ordemOk)
        throw new Error(
          `Meses fora da ordem/esperados: ${json.previsao_mensal
            .map((x) => x.mes)
            .join(", ")}`
        );

      salvarCache(json, mesesAlvo);
      previsaoData = json;
    }

    const dadosHistoricos = mensal.map((item) => ({
      mes: item.mes,
      novos_clientes_previstos: item.new_customers_total,
      rmse_previsto: 0,
      previsao: false,
    }));

    const dadosPrevisao = previsaoData.previsao_mensal.map((item) => ({
      mes: item.mes,
      novos_clientes_previstos: item.novos_clientes_previstos,
      rmse_previsto: item.rmse_previsto,
      previsao: true,
    }));

    const todosDados = [...dadosHistoricos, ...dadosPrevisao].sort((a, b) =>
      a.mes.localeCompare(b.mes)
    );

    return {
      previsao_mensal: todosDados,
      total_6_meses: previsaoData.total_6_meses,
      confianca: previsaoData.confianca,
    };
  }
}
