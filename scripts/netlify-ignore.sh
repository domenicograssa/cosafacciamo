#!/usr/bin/env bash
# Decide se Netlify può saltare la pubblicazione: 0 = salta, 1 = pubblica.
# Si salta solo se, dall'ultima versione pubblicata, sono cambiati soltanto file .md.
# Nel dubbio si pubblica.

# Senza cache Netlify passa due riferimenti uguali: succede con «Clear cache and
# deploy site», che serve dopo aver cambiato una variabile d'ambiente.
if [ -z "$CACHED_COMMIT_REF" ] || [ -z "$COMMIT_REF" ] || [ "$CACHED_COMMIT_REF" = "$COMMIT_REF" ]; then
  exit 1
fi

git diff --quiet "$CACHED_COMMIT_REF" "$COMMIT_REF" -- . ':(exclude,glob)**/*.md' && exit 0
exit 1
