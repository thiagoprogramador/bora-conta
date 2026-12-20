import {mkdirSync,writeFileSync} from 'node:fs';
import {dirname} from 'node:path';
import {PRIVACY_TITLE,PRIVACY_UPDATED,privacySections} from '../src/privacy.ts';

const escape = value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const sections=privacySections.map(section=>`<section><h2>${escape(section.title)}</h2>${section.paragraphs.map(p=>`<p>${escape(p)}</p>`).join('')}</section>`).join('\n');
const html=`<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(PRIVACY_TITLE)}</title>
<meta name="description" content="Política de privacidade do jogo matemático Bora Conta!">
<style>
:root{color-scheme:light;--navy:#0B1020;--mint:#38F5A7;--ink:#172033;--muted:#52617a;--border:#dce3ee}
*{box-sizing:border-box}body{margin:0;background:#f7f9fc;color:var(--ink);font:16px/1.65 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}header{background:var(--navy);color:white;padding:24px 20px}header p{max-width:840px;margin:auto;font-size:24px;font-weight:900;letter-spacing:-.7px}header span{color:var(--mint)}main{max-width:840px;margin:0 auto;padding:36px 20px 48px}h1{font-size:clamp(29px,5vw,42px);line-height:1.17;letter-spacing:-1px;margin:0 0 8px}time{color:var(--muted)}section{padding-top:22px;margin-top:22px;border-top:1px solid var(--border)}h2{font-size:20px;line-height:1.3;margin:0 0 12px}p{margin:0 0 12px;overflow-wrap:anywhere}footer{border-top:1px solid var(--border);padding:20px;color:var(--muted);text-align:center;font-size:14px}
</style>
</head>
<body>
<header><p>Bora <span>Conta!</span></p></header>
<main>
<h1>Política de Privacidade</h1>
<p><time datetime="2026-12-20">Atualizada em ${escape(PRIVACY_UPDATED)}</time></p>
${sections}
</main>
<footer>Bora Conta! · Thiago Programador</footer>
</body>
</html>
`;
const target='public/apps/bora-conta/privacidade/index.html';
mkdirSync(dirname(target),{recursive:true});writeFileSync(target,html,'utf8');
console.log(`Política gerada: ${target}`);
