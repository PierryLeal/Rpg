# Modelos 3D de Criaturas

Coloque arquivos `.glb` nesta pasta. O jogo carrega automaticamente e faz fallback para geometria procedural se o arquivo não existir.

## Arquivos esperados

| Arquivo           | Criatura               | Label |
|-------------------|------------------------|-------|
| `dragon.glb`      | Dragão (vermelho/verde) | DR, DV |
| `lich.glb`        | Lich                   | LI |
| `vampire.glb`     | Vampiro                | VA |
| `troll.glb`       | Troll                  | TR |
| `giant.glb`       | Gigante                | GI |
| `skeleton.glb`    | Esqueleto              | SK |
| `zombie.glb`      | Zumbi                  | ZM |
| `wolf.glb`        | Lobo                   | WF, WL |
| `goblin.glb`      | Goblin / Goblin Chefe  | GB, GC |
| `kobold.glb`      | Kobold                 | KB |
| `orc.glb`         | Orc / Orc Capitão      | OR, OC |
| `cultist.glb`     | Cultista / Fanático    | CU, FM |
| `bandit.glb`      | Bandido / Capitão      | BN, BC |
| `guard.glb`       | Guarda                 | GD |
| `player.glb`      | Jogador (padrão)       | isPlayer=true |

## Fontes gratuitas CC0

### Quaternius (melhor opção — CC0, game-ready)
- **Poly Halloween** (esqueletos, zumbis, bruxas): https://quaternius.com/packs/polyhalloween.html
- **Ultimate Animals** (lobos, ursos): https://quaternius.com/packs/ultimateanimals.html
- **Ultimate Modular RPG Characters** (guerreiros, magos, rogues): https://quaternius.com/packs/ultimatemoduladrpgcharacters.html
- **Ultimate Fantasy Monsters** (se disponível): https://quaternius.com

### Poly Pizza (CC0, simples/estilizados)
- https://poly.pizza — busque por "orc", "goblin", "skeleton" etc.

### Kenney (CC0)
- https://kenney.nl/assets — kits de RPG e masmorras

## Formato
- Exportar como **GLB** (binário, não GLTF+JSON)
- Escala em metros — o jogo redimensiona automaticamente para o tile
- A criatura deve estar em pé na origem (Y=0 = chão dos pés)
- Pose T-pose ou pose de idle funciona bem

## Personagem do jogador customizado
O campo `modelUrl` no Token aceita qualquer caminho de `/public/`:
```
token.modelUrl = '/models/creatures/meu-personagem.glb'
```
Isso permite que cada jogador tenha seu próprio modelo.
