#!/bin/bash
cd /Users/t998827/fotball/fotballfesten-watcher
source .env && export TWILIO_SID TWILIO_TOKEN TWILIO_FROM

while true; do
  node watch.js
  echo "--- Venter 30 sekunder ---"
  sleep 30
done
