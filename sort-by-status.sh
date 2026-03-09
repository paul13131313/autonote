#!/bin/bash
# sort-by-status.sh
# STATUS.mdのWORKS順にOGP画像をソートして連番リネーム

STATUS_FILE="$HOME/dev/my-products/STATUS.md"
INPUT_DIR="$HOME/dev/autonote/input/ogp-collection"
OUTPUT_DIR="$INPUT_DIR/renamed"

if [ ! -f "$STATUS_FILE" ]; then
  echo "エラー: STATUS.md が見つかりません: $STATUS_FILE"
  exit 1
fi

if [ ! -d "$INPUT_DIR" ]; then
  echo "エラー: ogp-collection が見つかりません。先に npm run collect を実行してください"
  exit 1
fi

mkdir -p "$OUTPUT_DIR"
# 既存ファイルをクリア
rm -f "$OUTPUT_DIR"/*.png

# STATUS.mdのWORKSテーブルからURLを順番に取得し、マッチキーを抽出
# GitHub Pages: https://paul13131313.github.io/プロジェクト名/ → パス部分
# Vercel: https://サブドメイン.vercel.app/ → サブドメイン部分
URLS=$(grep -E '^\| [0-9]+ \|' "$STATUS_FILE" | grep -oE 'https://[^ |]+' | sed 's|/$||')

COUNT=1
MATCHED=()
UNMATCHED=()

# WORKSの順番でマッチング
while IFS= read -r url; do
  KEY=""

  # GitHub Pages URL → パス部分を取得
  if echo "$url" | grep -q 'github\.io/'; then
    KEY=$(echo "$url" | sed 's|.*/||')
  # Vercel URL → サブドメインを取得
  elif echo "$url" | grep -q '\.vercel\.app'; then
    KEY=$(echo "$url" | sed 's|https://||' | sed 's|\.vercel\.app.*||')
  # その他（独自ドメインなど） → ドメイン名を試す
  else
    KEY=$(echo "$url" | sed 's|https://||' | sed 's|/.*||' | sed 's|\..*||')
  fi

  [ -z "$KEY" ] && continue

  FILE="$INPUT_DIR/${KEY}_ogp.png"
  if [ -f "$FILE" ]; then
    NUM=$(printf "%03d" $COUNT)
    cp "$FILE" "$OUTPUT_DIR/${NUM}.png"
    echo "$NUM.png <- ${KEY}_ogp.png"
    MATCHED+=("$KEY")
    COUNT=$((COUNT + 1))
  fi
done <<< "$URLS"

# マッチしなかったファイルを末尾に追加
for FILE in "$INPUT_DIR"/*_ogp.png; do
  [ -f "$FILE" ] || continue
  BASENAME=$(basename "$FILE")
  PROJECT=${BASENAME%_ogp.png}

  # 既にマッチ済みかチェック
  FOUND=0
  for M in "${MATCHED[@]}"; do
    if [ "$M" = "$PROJECT" ]; then
      FOUND=1
      break
    fi
  done

  if [ $FOUND -eq 0 ]; then
    NUM=$(printf "%03d" $COUNT)
    cp "$FILE" "$OUTPUT_DIR/${NUM}.png"
    echo "$NUM.png <- ${BASENAME}（STATUS.md未登録）"
    UNMATCHED+=("$PROJECT")
    COUNT=$((COUNT + 1))
  fi
done

TOTAL=$((COUNT - 1))
echo ""
echo "完了！ $OUTPUT_DIR に ${TOTAL} 枚出力しました"
echo "マッチ: ${#MATCHED[@]} 枚 / 未登録: ${#UNMATCHED[@]} 枚"
