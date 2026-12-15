#!/usr/bin/env node
/**
 * Fiscal das regras visuais: falha se algum arquivo em src/ usar
 * contorno (stroke) ou desfoque (blur / feGaussianBlur).
 * Gradientes só são permitidos em src/components/fx/Glow.tsx.
 */
import { readdirSync, readFileSync, statSync } from "fs";
import { join, relative } from "path";

const ROOT = new URL("../src", import.meta.url).pathname;
const RULES = [
  { re: /\bstroke(Width|Linecap|Linejoin|Dasharray|Opacity)?\s*[=:]/, msg: "stroke é proibido — use cápsulas preenchidas" },
  { re: /\bstroke-(width|linecap|linejoin|dasharray)\b/, msg: "stroke é proibido — use cápsulas preenchidas" },
  { re: /feGaussianBlur|filter\s*[:=]\s*["'`]?\s*blur|blur\(/, msg: "blur é proibido — profundidade vem de cor/escala/paralaxe" },
  { re: /<(linear|radial)Gradient/, msg: "gradiente só em fx/Glow.tsx (fontes de luz)", allow: ["components/fx/Glow.tsx"] },
];

const files = [];
const walk = (dir) => {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?|jsx?)$/.test(f)) files.push(p);
  }
};
walk(ROOT);

let errors = 0;
for (const file of files) {
  const rel = relative(ROOT, file);
  readFileSync(file, "utf8")
    .split("\n")
    .forEach((line, i) => {
      if (/^\s*(\/\/|\*|\/\*)/.test(line)) return; // ignora comentários
      for (const r of RULES) {
        if (r.allow?.includes(rel)) continue;
        if (r.re.test(line)) {
          console.error(`✖ src/${rel}:${i + 1}  ${r.msg}\n    ${line.trim()}`);
          errors++;
        }
      }
    });
}
if (errors) {
  console.error(`\n${errors} violação(ões) das regras visuais.`);
  process.exit(1);
}
console.log(`✔ ${files.length} arquivos sem stroke/blur/gradiente indevido.`);
