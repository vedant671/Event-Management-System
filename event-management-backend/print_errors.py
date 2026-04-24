import json
import sys

with open("eslint_out_utf8.json", "r", encoding="utf-8") as f:
    data = json.load(f)

for file in data:
    if file["errorCount"] > 0:
        for msg in file["messages"]:
            print(f"File: {file['filePath']}")
            print(f"Line {msg['line']}: {msg['message']}")
