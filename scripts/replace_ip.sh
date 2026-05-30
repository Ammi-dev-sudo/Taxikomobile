#!/usr/bin/env bash
set -euo pipefail

OLD='172.20.10.2'
NEW='172.20.10.2'

# Recherche des fichiers contenant l'adresse (ignore .git et backups)
FOUND=$(grep -RIl --binary-files=without-match --exclude-dir=.git --exclude='*.bak' "$OLD" . || true)

if [ -z "$FOUND" ]; then
  echo "Aucune occurrence de $OLD trouvée dans le dépôt."
  exit 0
fi

if [ "${1:-}" != "--apply" ]; then
  echo "Mode simulation (dry-run). Fichiers qui seraient modifiés :"
  echo "$FOUND"
  echo
  echo "Pour appliquer les remplacements et sauvegarder des backups, lancez :"
  echo "  $0 --apply"
  exit 0
fi

echo "Application des remplacements : $OLD -> $NEW"
for f in $FOUND; do
  perl -0777 -pe "s/\Q$OLD\E/$NEW/g" -i.bak "$f"
  echo "Modifié : $f (backup : $f.bak)"
done

echo "Remplacements terminés. Vérifiez les fichiers modifiés et supprimez les .bak si tout est correct."
