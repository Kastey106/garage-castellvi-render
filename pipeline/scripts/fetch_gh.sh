#!/bin/bash
# downloads every finished chunk artifact of the render run that is not here yet
cd /root/humo/out/gh
RUN=$1
gh api "repos/Kastey106/garage-castellvi-render/actions/runs/$RUN/artifacts?per_page=100" --jq '.artifacts[] | "\(.id) \(.name)"' | while read id name; do
  [ -f "$name.mp4" ] && continue
  gh api repos/Kastey106/garage-castellvi-render/actions/artifacts/$id/zip > "$name.zip" && unzip -o -q "$name.zip" && rm "$name.zip"
done
ls *.mp4 2>/dev/null | wc -l
