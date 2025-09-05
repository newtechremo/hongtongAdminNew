#!/bin/bash

for file in prompt/system_navi/*.txt; do
    if [ -f "$file" ]; then
        echo "처리중: $file"
        cat "$file" | claude code
        wait $!
        echo "완료: $file"
        echo "------------------------"
        sleep 2
    fi
done

echo "모든 파일 처리 완료"