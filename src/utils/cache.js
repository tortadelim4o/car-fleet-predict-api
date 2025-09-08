import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const CACHE_FILE = "./cache/previsao_cache.json";
const CARDS_CACHE_FILE = "./cache/cards_cache.json";

export function criarDiretorioCache() {
  const cacheDir = path.dirname(CACHE_FILE);
  if (!fs.existsSync(cacheDir)) {
    fs.mkdirSync(cacheDir, { recursive: true });
  }
}

export function salvarCache(previsao, mesesAlvo) {
  criarDiretorioCache();
  const cacheData = {
    timestamp: new Date().toISOString(),
    meses_previstos: mesesAlvo,
    previsao: previsao,
  };
  fs.writeFileSync(CACHE_FILE, JSON.stringify(cacheData, null, 2));
}

export function carregarCache(mesesAlvo) {
  if (!fs.existsSync(CACHE_FILE)) {
    return null;
  }

  try {
    const cacheData = JSON.parse(fs.readFileSync(CACHE_FILE, "utf8"));

    const mesesCache = JSON.stringify(cacheData.meses_previstos);
    const mesesAtuais = JSON.stringify(mesesAlvo);

    if (mesesCache === mesesAtuais) {
      return cacheData.previsao;
    } else {
      return null;
    }
  } catch (error) {
    return null;
  }
}

export function salvarCacheCards(cards, hashDados) {
  criarDiretorioCache();
  const cacheData = {
    timestamp: new Date().toISOString(),
    hash_dados: hashDados,
    cards: cards,
  };
  fs.writeFileSync(CARDS_CACHE_FILE, JSON.stringify(cacheData, null, 2));
}

export function carregarCacheCards(hashDados) {
  if (!fs.existsSync(CARDS_CACHE_FILE)) {
    return null;
  }

  try {
    const cacheData = JSON.parse(fs.readFileSync(CARDS_CACHE_FILE, "utf8"));

    if (cacheData.hash_dados === hashDados) {
      return cacheData.cards;
    } else {
      return null;
    }
  } catch (error) {
    return null;
  }
}

export function gerarHashDados(mensal) {
  const dadosString = JSON.stringify(
    mensal.map((m) => ({
      mes: m.mes,
      new_customers_total: m.new_customers_total,
      cars_rented_total: m.cars_rented_total,
    }))
  );
  return crypto.createHash("md5").update(dadosString).digest("hex");
}
