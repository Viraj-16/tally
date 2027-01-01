#!/bin/zsh
cd "${0:A:h}" || exit 1
for runtime in "$(command -v node)" /opt/homebrew/bin/node /usr/local/bin/node /Applications/ChatGPT.app/Contents/Resources/node; do
  if [[ -x "$runtime" ]] && "$runtime" -e 'process.exit(Number(process.versions.node.split(".")[0])>=20?0:1)' 2>/dev/null; then
    exec "$runtime" quotes.cjs --open
  fi
done
echo 'Install Node.js 20 or later to use quotes. Tally.html still works offline.'
exit 1
