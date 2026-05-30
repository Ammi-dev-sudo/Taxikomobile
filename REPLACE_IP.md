# Remplacement d'IP : 172.20.10.2 -> 172.20.10.2

Ce dépôt inclut un script utile pour trouver et remplacer toutes les occurrences de l'adresse IP `172.20.10.2` par `172.20.10.2`.

Fichiers ajoutés :
- `scripts/replace_ip.sh` : script de recherche (dry-run) et d'application (avec backups `.bak`).

Usage :

1. Dry-run (liste les fichiers qui seraient modifiés) :

```
./scripts/replace_ip.sh
```

2. Appliquer les remplacements (créera des fichiers de sauvegarde `*.bak`) :

```
./scripts/replace_ip.sh --apply
```

Notes :
- Les fichiers `.bak` sont conservés pour vérification ; supprimez-les manuellement si tout est correct.
- Le script ignore le dossier `.git` et les fichiers `*.bak`.
