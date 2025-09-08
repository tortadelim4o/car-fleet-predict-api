export const createCardsPrompt = (mensal, previsaoFutura) => {
  const valores = mensal.map((m) => m.new_customers_total);
  const alugueis = mensal.map((m) => m.cars_rented_total);
  const mediaClientes = valores.reduce((a, b) => a + b, 0) / valores.length;
  const mediaAlugueis = alugueis.reduce((a, b) => a + b, 0) / alugueis.length;
  const totalNovosClientes = previsaoFutura.reduce(
    (sum, item) => sum + item.novos_clientes_previstos,
    0
  );
  const rmseMedio =
    previsaoFutura.reduce((sum, item) => sum + item.rmse_previsto, 0) /
    previsaoFutura.length;

  return `
Você é um analista financeiro especializado em métricas de negócio para empresas de aluguel de veículos.

DADOS HISTÓRICOS COMPLETOS:
${JSON.stringify(mensal, null, 2)}

PREVISÃO DE NOVOS CLIENTES (próximos 6 meses):
${JSON.stringify(previsaoFutura, null, 2)}

ANÁLISE ESTATÍSTICA:
- Média histórica de novos clientes: ${mediaClientes.toFixed(1)} clientes/mês
- Média histórica de aluguéis: ${mediaAlugueis.toFixed(1)} aluguéis/mês
- Total previsto de novos clientes (6 meses): ${totalNovosClientes}
- RMSE médio da previsão: ${rmseMedio.toFixed(1)}

OBJETIVO:
Calcular métricas financeiras e operacionais realistas baseadas nos dados históricos e previsões, sem usar valores fixos ou assumidos.

MÉTODO/REGRAS (SIGA ESTRITAMENTE):
1) DEMANDA DE ALUGUÉIS:
   - Analise a relação histórica entre novos clientes e aluguéis
   - Calcule a proporção média de aluguéis por novo cliente
   - Aplique essa proporção aos novos clientes previstos
   - Considere sazonalidade e tendências

2) TAXA DE OCUPAÇÃO:
   - Analise a eficiência operacional histórica
   - Calcule baseado na capacidade vs. demanda real
   - Considere melhorias operacionais ao longo do tempo
   - Mantenha realismo (não exceda 100%)

3) RECEITA MENSAL:
   - Analise a receita histórica baseada nos aluguéis
   - Calcule valor médio por aluguel baseado nos dados
   - Considere variações sazonais e de preço
   - Projete receita baseada na demanda prevista

4) CUSTOS DE MANUTENÇÃO:
   - Analise custos históricos por aluguel
   - Calcule baseado na intensidade de uso
   - Considere desgaste e manutenção preventiva
   - Projete custos baseados na demanda prevista

5) MARGEM OPERACIONAL:
   - Calcule baseado na receita e custos projetados
   - Considere custos fixos e variáveis
   - Mantenha realismo financeiro

6) NÍVEL DE CONFIANÇA:
   - Baseado na consistência dos dados históricos
   - Considere a variabilidade das previsões
   - Use: "alta" (dados consistentes), "média" (alguma variabilidade), "baixa" (alta incerteza)

IMPORTANTE:
- NÃO use valores fixos ou assumidos
- Baseie TODOS os cálculos nos dados históricos reais
- Mantenha consistência com os padrões observados
- Responda APENAS JSON válido, sem texto extra
- Use números reais (não percentuais para valores monetários)

`;
};
