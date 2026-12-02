# Site da Feira de Ciências

Site de página única (HTML + CSS + JavaScript puros, sem build) para abrir pelo QR Code no celular e assistir aos 3 vídeos do trabalho.

## Arquivos

| Arquivo | Para que serve | Precisa editar? |
|---|---|---|
| `index.html` | Estrutura da página | Não |
| `style.css` | Visual. Bloco **1. TEMA** no topo define cores, cantos e sombras | Só para mudar a paleta |
| `script.js` | Objeto **CONFIG** no topo = todos os textos e vídeos | **Sim, só o CONFIG** |

## Como trocar o tema

1. Abra `script.js` e edite apenas o objeto `CONFIG`.
2. Troque tudo o que estiver entre `[colchetes]`.
3. No `titulo`, coloque `*asteriscos*` em volta da palavra que deve ganhar o degradê. Exemplo: `"Energia que vem do *Sol*"`.
4. Para mudar as cores, edite as variáveis `--accent`, `--accent-2` e `--accent-3` no bloco **1. TEMA** do `style.css`.

## Como colocar os vídeos

Cada vídeo pode vir de **um** destes dois jeitos. Dá para misturar: por exemplo, 2 hospedados e 1 no YouTube.

### Opção A: hospedado no GitHub (padrão)

1. Comprima o vídeo (veja abaixo).
2. Coloque os arquivos na pasta `videos/` com os nomes `video1.mp4`, `video2.mp4` e `video3.mp4`.
3. Se quiser, adicione uma capa para cada um: `video1.jpg`, `video2.jpg`, `video3.jpg` (1280×720).
4. Pronto. O site encontra os arquivos sozinho. Enquanto um arquivo não existir, o cartão mostra "Vídeo X em breve".

**Limites:** cada arquivo pode ter no máximo **100 MB**. O ideal é ficar abaixo de **30 MB**, para carregar rápido no 4G.

**Comprimir com ffmpeg** (gratuito): gera MP4 720p que começa a tocar antes de terminar de baixar.

```powershell
ffmpeg -i original.mp4 -vf "scale=-2:720" -c:v libx264 -crf 26 -preset slow -c:a aac -b:a 96k -movflags +faststart videos/video1.mp4
```

**Gerar a capa** a partir do segundo 3 do vídeo:

```powershell
ffmpeg -ss 3 -i videos/video1.mp4 -frames:v 1 -vf "scale=1280:-2" -q:v 4 videos/video1.jpg
```

**Sem ffmpeg:** use o **HandBrake** (gratuito) com o preset *Fast 720p30* e a opção *Web Optimized* marcada.

### Opção B: YouTube

No `CONFIG`, deixe `arquivo: ""` e cole o link em `youtube`. Aceita `youtube.com/watch?v=...`, `youtu.be/...` e `youtube.com/shorts/...`. O vídeo precisa estar como **Público** ou **Não listado**, com "Permitir incorporação" ligado.

Se os dois campos estiverem preenchidos, o arquivo tem prioridade e o YouTube vira **reserva**: se o `.mp4` não for encontrado, o site usa o link do YouTube.

### Hospedado ou YouTube?

| | Hospedado no GitHub | YouTube |
|---|---|---|
| Wi-Fi da escola bloqueia YouTube | ✅ funciona | ❌ não toca |
| Anúncios e vídeos recomendados | ✅ nenhum | ⚠️ podem aparecer |
| Internet fraca | ⚠️ qualidade fixa (comprima bem) | ✅ ajusta a qualidade sozinho |
| Arquivos grandes (mais de 100 MB) | ❌ não cabe | ✅ sem limite |

## Testar no computador

Se você abrir o `index.html` com dois cliques (`file://`), o YouTube pode mostrar **"Erro 153"**. Teste por um servidor local:

- **VS Code:** instale a extensão *Live Server* e clique em "Go Live".
- **Python:** rode `python -m http.server 5500` na pasta e abra `http://localhost:5500`.

## Publicar no GitHub

1. Crie o repositório em github.com → **New repository** → nome (ex.: `feira-ciencias`) → Private ou Public.
2. Envie os arquivos: **Add file → Upload files** → arraste `index.html`, `style.css`, `script.js`, `README.md` **e a pasta `videos`** → **Commit changes**. Pelo navegador, o upload aceita até 25 MB por arquivo. Para vídeos maiores (até 100 MB), use o **GitHub Desktop** ou o `git push`.
3. Ative o Pages: **Settings → Pages → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
4. Em 1 a 3 minutos o endereço aparece no topo da página: `https://SEU-USUARIO.github.io/feira-ciencias/`.
5. Para atualizar depois, edite o arquivo no GitHub (ícone de lápis) e faça o commit. O site atualiza sozinho em cerca de 1 minuto.

### Limitações com repositório privado

- No plano **GitHub Free**, o Pages **só funciona com repositório público**. Com o repositório privado, a opção não aparece.
- Para usar o Pages com repositório privado é preciso ter **GitHub Pro, Team ou Enterprise**. Estudantes conseguem o Pro de graça pelo **GitHub Student Developer Pack** (education.github.com).
- Mesmo com o repositório privado, **o site publicado é público**: qualquer pessoa com o link consegue abrir. Só o código fica privado. Site com acesso restrito só existe no Enterprise Cloud, e o público da feira não conseguiria abrir.
- Alternativas gratuitas que aceitam repositório privado: **Netlify**, **Vercel** ou **Cloudflare Pages**. Basta conectar sua conta do GitHub e escolher o repositório, sem configurar build.

## Gerar o QR Code

1. Abra o site publicado no celular e confira se tudo funciona.
2. Copie a URL final, com `https://` e a barra no final.
3. Gere o QR Code em um gerador confiável. Se o gerador tiver a opção, escolha correção de erro **Q** ou **H** (o código continua lendo mesmo se o papel amassar).
4. Prefira gerador de **QR estático**: alguns geradores "dinâmicos" param de funcionar depois de um período de teste.
5. Imprima com pelo menos **8 × 8 cm**, preto sobre branco, com uma margem branca em volta. Teste com 2 ou 3 celulares diferentes antes da feira.

## Acessibilidade e desempenho já incluídos

- Respeita "Reduzir movimento" (animações desligadas) e "Reduzir transparência" (vidro vira superfície sólida).
- Foco visível no teclado, link "Pular para os vídeos", rótulos ARIA nos botões e no player.
- O YouTube só carrega quando a pessoa toca no vídeo. Antes disso aparece só a miniatura, o que ajuda com internet fraca.
- A animação de partículas pausa quando sai da tela ou quando a aba fica em segundo plano.
