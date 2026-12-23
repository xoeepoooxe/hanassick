def main() -> None:
    """`uv run server` 로 개발 서버를 켠다."""
    import uvicorn

    uvicorn.run("server.main:app", reload=True)
