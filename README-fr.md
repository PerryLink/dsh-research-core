# dsh-research-core

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**REP v1 — le protocole partagé de preuves de recherche, le stockage adressé par contenu et le vérificateur hors ligne pour la famille de plugins de recherche DeepSeek Harness.**

![dsh-research-core plugin card in DeepSeek Harness Web UI](docs/assets/dsh-research-core-plugins-card-2026-12-13.png)

### Vérifier les enregistrements exportés

> `dsh-research-core` fournit le service partagé `ctx.researchEvidence` (aucun outil de chat autonome). Associez-le aux plugins de recherche frères ou vérifiez hors ligne un fichier `.rep.json` exporté via `npx dsh-rep-verify path/to/record.rep.json`.

## Aperçu

`dsh-research-core` constitue le socle commun de la famille de plugins de recherche DeepSeek Harness. Il définit **REP v1** (Research Evidence Protocol), fournit un magasin de preuves adressé par contenu SHA-256 et inclut la CLI autonome `dsh-rep-verify` afin que tout résultat de recherche puisse être recalculé et audité indépendamment.

En offrant à chaque plugin de vérification, de citation, de statistique et de revue systématique le même schéma de preuves et un sceau inviolable, il transforme les workflows multi-plugins en une piste d'audit unique et vérifiable.

## Démarrage rapide

Installez le paquet dans votre profil DeepSeek Harness :

```bash
dsh plugin --profile <name> add dsh-research-core
```

Une fois monté, les plugins de recherche frères détectent automatiquement le service `ctx.researchEvidence` et écrivent preuves, instantanés et événements d'audit dans le magasin partagé `.research-rep`. Pour vérifier hors ligne un enregistrement `.rep.json` exporté :

```bash
npx dsh-rep-verify path/to/record.rep.json
```

> **Note sur le service de base** : `dsh-research-core` **n'enregistre aucun outil de chat autonome** — associez-le à des plugins frères (tels que `dsh-cite-verify`, `dsh-statcheck`, `dsh-claim-verify` ou `dsh-grant-cn`) pour exécuter des vérifications dans le chat.

## Capacités principales

- **Schéma et types REP v1** : Définit le JSON Schema et les types TypeScript pour 9 entités clés — `SourceRef`, `Snapshot`, `Anchor`, `Evidence`, `Claim`, `CheckResult`, `Artifact`, `AuditEvent` et `ReportManifest` — regroupées dans un `ResearchRecord` `.rep.json` portable.
- **Magasin d'instantanés adressé par contenu** : Stocke les réponses sources et artefacts par empreinte SHA-256 sous `objects/<sha256>` afin que chaque citation ou vérification pointe vers des octets immuables.
- **Sceau canonique de manifeste et chaîne d'audit** : Calcule un sceau JSON canonique sur le manifeste et relie les événements d'audit par chaîne de hachage pour détecter immédiatement toute altération.
- **Export SARIF 2.1.0** : Sérialise les résultats de vérification au format standard SARIF 2.1.0 pour les pipelines CI et les visionneuses d'analyse de code.
- **Vérificateur hors ligne autonome** : Inclut la CLI `dsh-rep-verify` pour recalculer les empreintes d'instantanés, relocaliser les citations exactes et vérifier les sceaux sans lancer l'hôte.

## Fonctionnement

![dsh-research-core REP v1 architecture flow](docs/assets/dsh-research-core-flow-v5-light.svg)

1. Les plugins de recherche appellent `ctx.researchEvidence` pour enregistrer des sources, stocker des instantanés d'octets immuables, ancrer des extraits exacts et consigner des vérifications déterministes.
2. Chaque écriture ajoute des entrées structurées au magasin `.research-rep` de l'espace de travail et chaîne séquentiellement les empreintes `AuditEvent`.
3. Lorsqu'un workflow scelle un `ResearchRecord` (`.rep.json`), `dsh-research-core` calcule un condensé canonique du manifeste et relaie éventuellement les résultats vers `ctx.researchReport`.
4. `dsh-rep-verify` lit le fichier `.rep.json` de façon indépendante, vérifie chaque empreinte et ancre de citation, puis renvoie `verified` ou la liste exacte des écarts d'intégrité.

## Commandes, outils et interface

`dsh-research-core` fournit un service d'exécution partagé (`ctx.researchEvidence`) et une CLI de vérification plutôt que des outils de chat LLM autonomes :

| Surface | Nom | Rôle |
| --- | --- | --- |
| Service | `ctx.researchEvidence` | API REP v1 partagée de stockage, instantanés, ancres, affirmations, vérifications, audit et scellement |
| Passerelle | `ctx.researchReport` | Intégration optionnelle reliant les enregistrements REP scellés à la génération de rapports |
| CLI | `dsh-rep-verify` | Vérificateur hors ligne recalculant les sceaux de manifeste, empreintes SHA-256 et ancres textuelles |

## Configuration

Le plugin fonctionne immédiatement sans configuration obligatoire. Les chemins de stockage, options de scellement et paramètres de schéma optionnels sont décrits dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et limitations connues

- **Stockage strictement local** : Écrit uniquement dans le répertoire `.research-rep` de l'espace de travail actif ; aucune requête réseau sortante ni appel d'API LLM externe.
- **Vérification déterministe** : Les éléments `not_found` ou manquants sont explicitement marqués `skipped` ou `unchecked`, jamais fabriqués comme réussis ou échoués.
- **Intégrité vs vérité** : Le sceau du manifeste prouve que les instantanés et vérifications enregistrés n'ont pas été modifiés depuis le scellement ; il ne juge pas indépendamment la validité scientifique externe au-delà des contrôles consignés.

## Compatibilité

DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`) · Node.js `^24.22.3 || >=26.13.1` · OS : Windows / macOS / Linux · Licence : Apache-2.0

## Extensions et utilisation avancée

- **Créer des plugins compatibles REP** : Importez les types TypeScript et schémas REP v1 depuis `dsh-research-core` et injectez `researchEvidence` comme service Cordis optionnel afin que votre plugin se dégrade proprement en mode autonome.
- **Portes d'audit CI/CD** : Exécutez `dsh-rep-verify` en intégration continue pour valider les artefacts `.rep.json` et exporter des diagnostics SARIF 2.1.0.

## FAQ

**Dois-je installer `dsh-research-core` manuellement si j'utilise `dsh-research-pack` ?**
Non. `dsh-research-pack` regroupe `dsh-research-core` avec 11 plugins de recherche frères.

**`dsh-rep-verify` peut-il fonctionner sans DeepSeek Harness installé ?**
Oui. `dsh-rep-verify` est une CLI Node.js autonome qui lit les fichiers `.rep.json` et vérifie empreintes, sceaux et ancres hors ligne.

## Écosystème et interopérabilité

`dsh-research-core` est la couche fondamentale de la suite de recherche DeepSeek Harness (`dsh-cite-verify`, `dsh-claim-verify`, `dsh-doc-anchor`, `dsh-statcheck`, `dsh-retraction-watch`, `dsh-repro-audit`, `dsh-sr-ledger`, `dsh-meta-analysis`, `dsh-manuscript-check`, `dsh-dataset-card`, `dsh-dmp`, etc.). Consultez le catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm test
pnpm build
```

Distribué sous licence [Apache-2.0](LICENSE). Plugin communautaire non affilié à DeepSeek.
