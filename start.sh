#!/usr/bin/env bash
# Temporary dev script: har service ko alag terminal window mein start karta hai (Git Bash on Windows)
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

SERVICES=(
  "auth"
  "product"
  "cart"
  "order"
  "payment"
  "ai-buddy"
  "notification"
  "seller-dashboard"
  "frontend"
)

for svc in "${SERVICES[@]}"; do
  dir="$ROOT_DIR/$svc"
  if [ ! -d "$dir" ]; then
    echo "Skipping missing folder: $svc"
    continue
  fi

  cmd.exe //c start "TradeMint - $svc" bash -c "cd \"$dir\" && npm run dev; exec bash"
  echo "Opened new terminal for $svc"
done

echo "All services launched in separate terminals! Frontend: http://localhost:5173"
