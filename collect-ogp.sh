#!/bin/bash
# collect-ogp.sh
# ~/dev/ 配下の全プロジェクトから public/ogp.png を集める

OUTPUT_DIR="$HOME/dev/autonote/input/ogp-collection"
mkdir -p "$OUTPUT_DIR"

find "$HOME/dev" -path "*/public/ogp.png" | while read filepath; do
  project=$(echo "$filepath" | sed "s|$HOME/dev/||" | cut -d'/' -f1)
  cp "$filepath" "$OUTPUT_DIR/${project}_ogp.png"
  echo "✅ $project → ${project}_ogp.png"
done

echo ""
echo "完了！ $OUTPUT_DIR に集めました"
echo "合計: $(ls "$OUTPUT_DIR" | wc -l) 枚"
