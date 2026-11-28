#!/bin/bash
STYLE=", glossy 3D icon illustration, smooth polished rounded surfaces, soft studio lighting from upper left, gentle green gradient palette with deep forest green and emerald green and fresh leaf green, subtle white reflective highlights, soft ambient shadow under the object, single object centered with generous margin, isolated on plain pure white background, premium environmental technology app icon, clean minimal composition, no text, no letters, no watermark, high quality 3D render"
SUCCESS=0; FAIL=0
while IFS='|' read -r name subject; do
  [ -z "$name" ] && continue
  if [ -s "${name}.png" ]; then echo "SKIP ${name} (exists)"; SUCCESS=$((SUCCESS+1)); continue; fi
  ok=""
  for attempt in 1 2 3; do
    if z-ai image -p "${subject}${STYLE}" -o "./${name}.png" -s 1024x1024 >/dev/null 2>&1 && [ -s "${name}.png" ]; then ok=1; break; fi
    echo "  retry ${name} (attempt ${attempt})"; sleep 2
  done
  if [ -n "$ok" ]; then echo "OK ${name}"; SUCCESS=$((SUCCESS+1)); else echo "FAIL ${name}"; FAIL=$((FAIL+1)); fi
done < prompts.txt
echo "DONE success=${SUCCESS} fail=${FAIL}"
