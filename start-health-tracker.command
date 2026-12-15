#!/bin/bash
cd "$(dirname "$0")"
[ -f dist/index.html ] || npm run build
(sleep 3; open http://127.0.0.1:5173) &
npm start
