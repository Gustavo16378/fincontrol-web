// Pos-build de producao: troca o endereco da API de desenvolvimento (http://localhost:8080) pelo
// endereco de producao nos arquivos gerados em dist/. Padrao: /api (proxy do Cloudflare Pages em
// functions/api, mesmo dominio do front, para o cookie SameSite=Strict do refresh token funcionar).
// Uso: API_URL=https://minha-api.com node scripts/aplicar-api-url.mjs
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ORIGEM = 'http://localhost:8080';
const destino = process.env.API_URL ?? '/api';
const raiz = 'dist';

function arquivos(dir) {
  return readdirSync(dir).flatMap((nome) => {
    const caminho = join(dir, nome);
    return statSync(caminho).isDirectory() ? arquivos(caminho) : [caminho];
  });
}

let trocados = 0;
for (const arquivo of arquivos(raiz).filter((a) => /\.(js|mjs|html)$/.test(a))) {
  const conteudo = readFileSync(arquivo, 'utf8');
  if (conteudo.includes(ORIGEM)) {
    writeFileSync(arquivo, conteudo.split(ORIGEM).join(destino));
    trocados++;
  }
}
console.log(`API_URL aplicada (${destino}) em ${trocados} arquivo(s).`);
if (trocados === 0) {
  console.error('Nenhum arquivo com o endereco de desenvolvimento: confira o build.');
  process.exit(1);
}
