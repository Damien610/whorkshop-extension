# 🤖 Workshop : OllamaSummarist
### Construire une extension Chrome avec un LLM local (Ollama)

---

> **Objectif** : À la fin de ce workshop, vous aurez une extension Chrome fonctionnelle capable de résumer n'importe quelle page web et d'en extraire des mots-clés, en utilisant un LLM local (Mistral 7B via Ollama) orchestré par un serveur Node.js.

---

## 🗺️ Architecture générale

```
┌─────────────────────────────────────────────────────────────┐
│                    NAVIGATEUR CHROME                        │
│                                                             │
│  ┌──────────────┐   ┌──────────────┐   ┌────────────────┐  │
│  │  popup.html  │   │ background.js│   │  content.js    │  │
│  │  popup.js    │──▶│ (service     │   │ (injecté dans  │  │
│  │  (Interface) │   │  worker)     │◀──│  chaque page)  │  │
│  └──────────────┘   └──────┬───────┘   └────────────────┘  │
│                            │                                 │
└────────────────────────────┼────────────────────────────────┘
                             │ HTTP (fetch)
                             ▼
┌────────────────────────────────────────────────────────────┐
│               SERVEUR NODE.JS (port 3000)                  │
│                                                            │
│  bridge.js ──▶ orchestrator.js ──▶ (planActions)         │
│      │                                                     │
│      ├──▶ summarizer.js ──────▶ Ollama /api/generate     │
│      └──▶ keywords_extractor.js ▶ Ollama /api/generate   │
└────────────────────────────────────────────────────────────┘
                             │
                             ▼
                    Ollama (port 11434)
                    Modèle : mistral:7b
```
**Flux de données :**
1. L'utilisateur saisit une question dans le popup
2. `popup.js` demande le texte de la page à `content.js`
3. `popup.js` envoie `TRIGGER_SUMMARY` à `background.js`
4. `background.js` fait un POST `/ask` vers le serveur bridge
5. `bridge.js` appelle `orchestrator.js` pour planifier les actions
6. `bridge.js` appelle `summarizer.js` et/ou `keywords_extractor.js`
7. Chaque agent appelle Ollama et retourne le résultat
8. Le résultat est sauvegardé dans `chrome.storage.local`
9. Le popup se met à jour automatiquement via `storage.onChanged`

---

## 📋 Prérequis

| Outil | Version | Vérification |
|-------|---------|--------------|
| Node.js | ≥ 18.0 | `node --version` |
| npm | ≥ 8.0 | `npm --version` |
| Ollama | Dernière | `ollama --version` |
| Chrome / Edge | Récent | — |
| Git | Quelconque | `git --version` |

---

## ⚙️ ÉTAPE 0 — Mise en place de l'environnement

### 0.1 — Installer Ollama

Téléchargez et installez Ollama depuis [https://ollama.com](https://ollama.com).

Vérifiez que le service est actif :
```bash
ollama serve
# Dans un autre terminal :
curl http://localhost:11434
# Réponse attendue : "Ollama is running"
```

### 0.2 — Télécharger le modèle Mistral

```bash
ollama pull mistral:7b
```

> ⏳ Cette étape peut prendre quelques minutes (modèle ~4 Go).

Vérifiez que le modèle fonctionne :
```bash
ollama run mistral:7b "Dis bonjour en une phrase"
```

### 0.2 — Télécharger le modèle Gemma

```bash
ollama pull gemma3:4b
```

> ⏳ Cette étape peut prendre quelques minutes.

Vérifiez que le modèle fonctionne :
```bash
ollama run gemma3:4b "Dis bonjour en une phrase"
```

### 0.3 — Configurer CORS pour Ollama

Pour permettre au serveur Node.js de communiquer avec Ollama, vous devez configurer la variable d'environnement `OLLAMA_ORIGINS`.

#### 🪟 Sur Windows (Ligne de commande)

1. **Quitter Ollama** : Cliquez avec le bouton droit sur l'icône Ollama dans la barre des tâches et choisissez **Quit Ollama**.

2. **Définir la variable d'environnement** :
```cmd
setx OLLAMA_ORIGINS "*"
```

3. **Redémarrer Ollama** : Relancez Ollama via le menu Démarrer.

#### 🍎 Sur macOS

1. **Quitter l'application** : Fermez complètement Ollama.

2. **Configuration du Shell** :
```bash
echo 'export OLLAMA_ORIGINS="*"' >> ~/.zshrc
source ~/.zshrc
```

3. **Lancement** : Lancez Ollama depuis le terminal pour prendre en compte la variable :
```bash
ollama serve
```

#### 🐧 Sur Linux (Systemd)

1. **Édition du service** :
```bash
sudo systemctl edit ollama.service
```

2. **Ajout de la configuration** (entre les lignes de commentaires) :
```ini
[Service]
Environment="OLLAMA_ORIGINS=*"
```

3. **Redémarrage du service** :
```bash
sudo systemctl daemon-reload
sudo systemctl restart ollama
```

#### ✅ Test de vérification

Testez si Ollama accepte les requêtes CORS :
```bash
curl -I -X OPTIONS http://localhost:11434/api/generate \
  -H "Origin: http://localhost:3000" \
  -H "Access-Control-Request-Method: POST"
```

Si vous voyez `Access-Control-Allow-Origin: *` dans la réponse, la configuration est réussie !

### 0.4 — Installer les dépendances Node.js

```bash
cd mcp
npm install
```

Vérifiez que les dépendances sont bien installées :
```bash
ls node_modules | grep -E "express|ollama|cors"
```

---

## 🚀 Étapes suivantes

✅ Environnement configuré ! Passez maintenant à la création de votre premier agent :

**[➡️ ÉTAPE 1 — Créer l'agent Summarizer avec une route API](./docs/STEP_1.md)**
