#!/usr/bin/env bash
# YÊN Paper & Card - Script khởi động nhanh 1 chạm trên MacBook

cd "$(dirname "$0")"

echo "=========================================================="
echo "   KHOI DONG YEN PAPER & CARD - ALL-IN-ONE ECOSYSTEM"
echo "=========================================================="
echo "He thong dang khoi chay may chu web cuc bo..."

if command -v ruby >/dev/null 2>&1; then
  ruby server.rb
else
  # Neu khong co ruby, mo truc tiep index.html tren Mac
  echo "Dang mo truc tiep file index.html qua Safari/Chrome..."
  open index.html
fi
