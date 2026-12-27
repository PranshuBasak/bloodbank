# Licoes Aprendidas e Checklist Future-Proof

Versao em ingles: [LESSONS_LEARNED.md](./LESSONS_LEARNED.md)

Resumo objetivo de engenharia, seguranca, auditoria e depuracao capturado ao construir o BloodBank (`v0.1.0-alpha`, Blood `v0.0.24`), mantido aqui para acelerar e blindar os proximos ciclos.

## 1. Blood `v0.0.24`, Nix e Performance no WSL2

- **Blood ainda nao esta no `nixpkgs`**: o PR `#606197` (`0.0.19`) entrou em `2026-12-23` e foi revertido 12h depois (`#606380`). Pine `github:grisetio/blood-nix` (mesmo commit em `flake.nix` e `devenv.lock`) e use `cachix.enable = false;` se nao estiver em `trusted-users`.
- **Sem registry oficial hospedado ainda**: `blood pkg` gerencia dependencias git de bibliotecas, nao binarios de apps. Distribua CLIs via GitHub Releases (`SHA256SUMS`), `flake.nix` (`nix run`), Homebrew tap e `install.sh` verificado por SHA-256.
- **Armadilhas do compilador/lint para acertar de primeira**:
  - Caminhos relativos ao workspace em `Batch.include` (`pkg/core/*.blood`).
  - Parametros emprestados pedem `.clone()` ao mover; adicione `@derive(Copy)` quando `lint[unmarked_copy]` acusar.
  - Use `loop { let .Some(x) = ... else { break } }` no lugar de `while (let ...)`.
  - Quebre linha logo apos abrir `"""` em strings multilinha; use `${x.y}` em interpolacao de campos.
  - Envolva `std.sys.Fs.exists` em `try ... catch`; prefira `for ... else` a flags booleanas (`lint[manual_for_else]`).
  - Passe o simbolo de entrada (`bloodbank.main`) ao `blood build`, nao o caminho do arquivo.
- **Custo de `/mnt/*` no WSL2**: varrer mounts NTFS no `PATH` levou `1.55s`. Pular `/mnt/*` por padrao (`BLOODBANK_SCAN_MNT=1` opcional) derrubou `bloodbank transfuse` para `0.01s` (155x mais rapido).

## 2. Seguranca, Privacidade e Auditoria

- **Regra pre-alpha de crypto/TLS**: `std.crypto`, BLAKE3 em `std.hash`, `pkg/bls`, `pkg/jwt`, `pkg/kzg`, `pkg/merkle`, `pkg/secp256k1`, `pkg/tls`, `pkg/tls/io` e `pkg/http/tls` nao sao auditados. Delegue HTTPS e SHA-256 para `curl --proto '=https' --tlsv1.2` + `sha256sum` do sistema e falhe fechado (`exit 1`) ate haver checksum pinado.
- **Registry declarativo apenas**: zero scripts/hooks em `registry/`; `unknown` permanece `unknown` (nunca `no`); zero metricas, estrelas ou benchmarks inventados.
- **CSP estrita (`default-src 'none'`)**: nunca gere `style="..."` em HTML ou `setAttribute("style", ...)` (bloqueado por `style-src 'self'`). Proteja no CI com grep. Atualizacoes CSSOM (`el.style.width = ...`) seguem permitidas.
- **Auditoria de icones de terceiros**: confira licenca permissiva (MIT/Apache-2.0/BSD/CC0), inspecione SVGs contra `<script>`, `foreignObject`, `javascript:`, `on*=` e URLs externas, cheque proporcao `viewBox` (banner vs icone quadrado), documente em `site/icons/ATTRIBUTION.md` e exiba via `<img>`.
- **Isolamento de patrocinio**: nunca misture pagamento com ranking organico, claims de recursos ou selos de verificacao.

## 3. Prevencao de Bugs de Frontend e `BloodSheetFX`

- **Heranca CSS em overlays**: drawers, modais e barras fora do wrapper interno (`.blood-sheet`) perdem variaveis, `font-family`, `a`, `::selection` e `:focus-visible`. Defina tokens e tipografia base em `:root` e `html, body`.
- **Barra de rolagem dupla**: aplique `overflow: hidden` em `html` e `body` (`is-locked`). Em modais centralizados, use `overflow: hidden` no modal, `flex-shrink: 0` no cabecalho e `overflow: auto; min-height: 0` no wrapper da tabela.
- **Race de fechamento**: guarde e chame `clearTimeout` nos timers de fechamento ao reabrir rapidamente em menos de 180ms.
- **Contraste em modo claro dentro de placas escuras**: use `pal.plateFg` (nao `pal.good`) em LEDs e ondas de osciloscopio desenhados dentro de placas escuras ou telas CRT.
- **Estados desabilitados e modais**: estilize `:disabled` explicitamente e abra tabelas de comparacao em modal centralizado (nunca escondidas abaixo de grades longas).
- **Cabos `scribble`**: `scribble(route, seed, wobble)` exige `1 + 3*M` pontos (4 = 1 cubica, 7 = 2). Roteie barramentos acima de fileiras horizontais com `ResizeObserver` para nao cruzar placas.
- **Guarda de paleta no CI**: mantenha grep automatico para impedir volta de verde/ambar fora do tema Blood (monocromatico + carmesim + pergaminho).

## 4. Dual-Host e Atalhos de Tooling

- **`packages.blood` + dual hosting**: reivindique `bank.bloodpkgs.org` na Cloudflare Pages **antes** de abrir o PR de 1 linha em `infinitytmbots/packages.blood` (evita subdomain takeover). Nao adicione `site/CNAME` no espelho do GitHub Pages (`pedrobrantes.github.io/bloodbank/`) e use caminhos relativos `./`. Mantenha `site/_headers` (Cloudflare) e `<meta>` CSP (GitHub Pages).
- **Confirme estado externo na fonte**: cheque status de PRs do `nixpkgs` ou upstreams direto na API do GitHub em vez de depender de resumos de busca web.
- **Debug local**: use `--noproxy 127.0.0.1` no `curl` para localhost sob proxy de sessao, `fd` em vez de `find`, `git log -n N`, heredoc `python3 - <<'PY'` e 4 crases ao envolver blocos Markdown que contem 3 crases internas.

## 5. Checklist Rapido Antes de PR ou Release

1. `python3 tools/build_registry.py --check`
2. `node --check site/theme.js && node --check site/blood-sheet-fx.js && node --check site/app.js`
3. Guards estaticos de CSP, paleta e SVGs (mesmos de `.github/workflows/ci.yml`)
4. `nix-instantiate --parse flake.nix devenv.nix` (e `nix flake check` quando alterar codigo Blood)
5. `blood check --all-errors && blood lint && blood test && blood build bloodbank.main -o build/bloodbank`
6. Revisar `site/` em `dark` e `light` (e `prefers-reduced-motion`) apos `Ctrl+Shift+R`.
