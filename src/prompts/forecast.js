export const createForecastPrompt = (mensal, ultimoMes, mesesAlvo) => {
  const ultimos12Meses = mensal.slice(-12);
  const ultimos6Meses = mensal.slice(-6);
  const valores = ultimos12Meses.map((m) => m.new_customers_total);
  const media12Meses = valores.reduce((a, b) => a + b, 0) / valores.length;
  const media6Meses =
    ultimos6Meses.reduce((a, b) => a + b.new_customers_total, 0) /
    ultimos6Meses.length;
  const minHistorico = Math.min(...valores);
  const maxHistorico = Math.max(...valores);
  const desvioPadrao = Math.sqrt(
    valores.reduce((sq, n) => sq + Math.pow(n - media12Meses, 2), 0) /
      valores.length
  );

  const tendencia =
    ultimos6Meses.length >= 2
      ? (ultimos6Meses[ultimos6Meses.length - 1].new_customers_total -
          ultimos6Meses[0].new_customers_total) /
        ultimos6Meses.length
      : 0;

  return `
Você é um analista de demanda especializado em previsões quantitativas realistas e consistentes.

DADOS HISTÓRICOS COMPLETOS:
${JSON.stringify(mensal, null, 2)}

ANÁLISE ESTATÍSTICA DOS DADOS:
- Média dos últimos 12 meses: ${media12Meses.toFixed(1)} clientes/mês
- Média dos últimos 6 meses: ${media6Meses.toFixed(1)} clientes/mês
- Intervalo histórico: ${minHistorico} - ${maxHistorico} clientes/mês
- Desvio padrão: ${desvioPadrao.toFixed(1)}
- Tendência dos últimos 6 meses: ${tendencia > 0 ? "+" : ""}${tendencia.toFixed(
    1
  )} clientes/mês
- Último mês registrado: ${ultimoMes} com ${
    mensal.at(-1)?.new_customers_total
  } novos clientes

PADRÕES IDENTIFICADOS:
- Variação típica mensal: ±${(desvioPadrao * 0.7).toFixed(0)} clientes
- Faixa de confiança (95%): ${(media12Meses - 2 * desvioPadrao).toFixed(
    0
  )} - ${(media12Meses + 2 * desvioPadrao).toFixed(0)} clientes

OBJETIVO:
Prever o número de novos clientes para os próximos 6 meses (nesta ordem exata: ${mesesAlvo.join(
    ", "
  )}), retornando também um RMSE esperado por mês e um nível de confiança.

MÉTODO/REGRAS (SIGA ESTRITAMENTE):
1) REALISMO ESTATÍSTICO:
   - Baseie as previsões na média dos últimos 6 meses (${media6Meses.toFixed(
     1
   )}) como ponto de partida
   - Aplique a tendência identificada (${
     tendencia > 0 ? "+" : ""
   }${tendencia.toFixed(1)} por mês) gradualmente
   - Mantenha variações mensais dentro de ±${(desvioPadrao * 0.8).toFixed(
     0
   )} clientes
   - NUNCA exceda o intervalo histórico (${minHistorico}-${maxHistorico}) sem justificativa clara

2) PADRÕES SAZONAIS:
   - Analise os dados históricos para identificar padrões mensais
   - Se houver sazonalidade clara, aplique-a nas previsões
   - Dê maior peso aos dados dos mesmos meses em anos anteriores

3) CÁLCULO DO RMSE:
   - RMSE baseado na variabilidade histórica: ${desvioPadrao.toFixed(1)}
   - Ajuste por mês baseado na estabilidade dos dados históricos
   - Use valores entre ${(desvioPadrao * 0.8).toFixed(1)} e ${(
    desvioPadrao * 1.2
  ).toFixed(1)}

4) CRITÉRIOS PARA CONFIANÇA:
   - **alta**: se a variação prevista é ≤ 10% e dentro do intervalo histórico
   - **media**: se a variação prevista é ≤ 20% e próxima ao histórico
   - **baixa**: se há grande incerteza ou extrapolação significativa

5) EXEMPLO DE PREVISÃO REALISTA:
   - Mês 1: ${media6Meses.toFixed(0)} ± ${(desvioPadrao * 0.5).toFixed(0)}
   - Mês 2: ${(media6Meses + tendencia).toFixed(0)} ± ${(
    desvioPadrao * 0.6
  ).toFixed(0)}
   - Continue aplicando tendência gradualmente com variações naturais

IMPORTANTE:
- Use **exatamente** os meses: ${mesesAlvo.join(", ")} na ordem especificada
- Previsões devem ser números inteiros
- Mantenha consistência com os padrões históricos
- Responda APENAS JSON válido, sem texto extra

`;
};
