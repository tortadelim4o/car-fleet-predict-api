import { carregarCSV, agregacaoMensal } from "../utils/csv.js";
import { ForecastService } from "./forecastService.js";
import { createCardsPrompt } from "../prompts/cards.js";
import { createCardsSchema } from "../utils/cardsSchema.js";
import {
  carregarCacheCards,
  salvarCacheCards,
  gerarHashDados,
} from "../utils/cache.js";

export class CardsService {
  constructor(forecastService) {
    this.forecastService = forecastService;
    this.client = forecastService.client;
  }

  async generateCards() {
    const dados = carregarCSV("./data/input/frota_aluguel_predicao.csv");
    const mensal = agregacaoMensal(dados);

    const hashDados = gerarHashDados(mensal);

    const cacheData = carregarCacheCards(hashDados);
    if (cacheData) {
      return cacheData;
    }

    const previsao = await this.forecastService.generateForecast();

    const previsaoFutura = previsao.previsao_mensal.filter(
      (item) => item.previsao === true
    );

    const cards = await this.generateCardsWithAI(
      mensal,
      previsaoFutura,
      previsao
    );

    salvarCacheCards(cards, hashDados);

    return cards;
  }

  async generateCardsWithAI(mensal, previsaoFutura, previsaoCompleta) {
    const input = createCardsPrompt(mensal, previsaoFutura);
    const schema = createCardsSchema();

    const resp = await this.client.responses.create({
      model: "gpt-4o-mini",
      input,
      text: {
        format: {
          name: "cards_metrics",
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

    this.validateCardsMetrics(json);

    return json;
  }

  validateCardsMetrics(metrics) {
    if (
      metrics.taxa_ocupacao_prevista > 1 ||
      metrics.taxa_ocupacao_prevista < 0
    ) {
      throw new Error("Taxa de ocupação deve estar entre 0 e 1");
    }

    if (
      metrics.margem_operacional_prevista > 1 ||
      metrics.margem_operacional_prevista < 0
    ) {
      throw new Error("Margem operacional deve estar entre 0 e 1");
    }

    if (
      metrics.receita_mensal_media < 0 ||
      metrics.custos_manutencao_media < 0
    ) {
      throw new Error("Valores financeiros não podem ser negativos");
    }
  }
}
