#!/bin/bash
curl -s -o /dev/null localhost:8811/ || (cd /home/claude && setsid nohup python3 -m http.server 8811 </dev/null >/dev/null 2>&1 & sleep 1)
cd /home/claude/fo-tools && python3 flow.py http://localhost:8811/nba-manager/ "$1" "$2" 2>&1 | grep -v "agent-proxy\|accounts.google\|If a host\|Allowed domains\|Use the Read\|^\s*$"
