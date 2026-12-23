"""서버의 API 설명서(OpenAPI)를 파일로 뽑는다. 프론트는 이걸로 TypeScript 타입을 만든다.

    uv run python -m server.export_openapi openapi.json
"""

import json
import sys

from server.main import app


def main() -> None:
    path = sys.argv[1] if len(sys.argv) > 1 else "openapi.json"
    with open(path, "w", encoding="utf-8") as f:
        json.dump(app.openapi(), f, ensure_ascii=False, indent=2)
        f.write("\n")


if __name__ == "__main__":
    main()
