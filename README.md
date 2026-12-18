# Desk Pet

Bichinho virtual de área de trabalho para Windows, feito com Electron e TypeScript.

O bichinho fica no canto inferior direito da tela, por cima das outras janelas. Ele pisca de vez em quando e, quando você clica nele, pula e solta um coração. Fora do bichinho, os cliques passam direto para o que estiver atrás.

## Requisitos

- Windows 10 ou 11
- [Node.js](https://nodejs.org/) 22.12 ou mais novo (o npm vem junto)

## Como rodar

    npm install
    npm start

O código fica em TypeScript (arquivos `.ts`). O `npm start` primeiro compila tudo com o `tsc` para a pasta `out/` e depois abre o app. Para só compilar, sem abrir, use `npm run build`. A pasta `out/` é apagada e gerada de novo a cada compilação e não vai para o Git.

Cada parte tem o seu `tsconfig.json` (`src/main/`, `src/preload/`, `src/renderer/` e `test/`), e todos herdam as opções comuns do `tsconfig.base.json`. Assim o TypeScript acusa erro se o código do computador usar coisas da página (como `document`) ou se a página usar coisas do Node (como `require`).

Para sair, clique com o botão direito no ícone rosa da bandeja do sistema e escolha "Sair".

## Como rodar os testes

    npm test

O `npm test` compila o projeto e roda os testes já compilados de `out/test/` com o executor que vem com o Node (`node --test`). Não precisa de nada além do `npm install`.

## Como o projeto está organizado

- `src/main/`: a parte que roda no computador. Abre a janela, cria o ícone da bandeja e lê os bichinhos da pasta `pets/`.
- `src/preload/`: a ponte entre as duas partes. Deixa a janela pedir só o que ela precisa, sem acesso ao resto do computador.
- `src/renderer/`: a página que aparece dentro da janela e anima o bichinho. O `index.html` e o `style.css` são lidos direto daqui; só o `renderer.ts` é compilado.
- `src/types/`: os tipos do `pet.json` e da ponte com a página (`pet.d.ts`, usado em todo o código) e o `window.deskPet` (`rendererWindow.d.ts`, só na página).
- `pets/`: um bichinho por pasta, com um `pet.json` e as imagens.
- `test/`: os testes automáticos.

## Como criar um novo tipo de bichinho

1. Crie uma pasta em `pets/<nomeDoTipo>/` com um `pet.json` e uma pasta `images/`.
2. Em `src/main/main.ts`, troque `activePetType` pelo nome da pasta.
3. Rode `npm test`. Ele confere se o `pet.json` está completo e se todas as imagens existem.

Exemplo de `pet.json`:

```json
{
  "name": "Blob de exemplo",
  "size": { "width": 96, "height": 96 },
  "images": {
    "idle": ["images/idle.svg"],
    "happy": ["images/idle.svg"]
  },
  "imageDescription": "Bichinho redondo cor de rosa com dois olhos e um sorriso"
}
```

| Campo | Obrigatório | O que é |
|---|---|---|
| `name` | sim | Nome do bichinho. |
| `size` | sim | `width` e `height` da imagem, em pixels. |
| `images.idle` | sim | Quadros do bichinho parado. O primeiro é o normal e o segundo, se houver, é o de olhos fechados para piscar. |
| `images.happy` | sim | Quadro mostrado quando o bichinho é clicado. |
| `images.<outra>` | não | Outras animações, como `walk` e `sleep`. Ficam guardadas para usos futuros. |
| `imageDescription` | sim | Texto alternativo que descreve o bichinho para leitores de tela. |

Cada animação é uma lista de caminhos de imagem, relativos à pasta do bichinho. As imagens precisam ficar dentro dessa pasta.

Os tipos desses campos ficam em `src/types/pet.d.ts`. Eles ajudam enquanto você escreve o código, mas não conferem o arquivo de verdade. Quem confere é o `src/main/petConfigValidator.ts`, toda vez que o app abre.

## Licença

- **Código:** [PolyForm Noncommercial 1.0.0](LICENSE). Você pode usar, copiar e modificar o código à vontade, desde que não seja para ganhar dinheiro.
- **Desenhos dos bichinhos (pasta `pets/`):** [CC BY-NC 4.0](pets/LICENSE). Você pode usar e adaptar os desenhos sem fins comerciais, desde que dê o crédito a quem desenhou. Os desenhos são de autoria de Flávia Figueredo.
