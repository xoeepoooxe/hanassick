def test_health(client) -> None:
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"
    assert r.json()["ai"] in ("claude", "mock")


def test_cors_allows_frontend_only(client) -> None:
    def preflight(origin: str):
        return client.options(
            "/explain",
            headers={
                "Origin": origin,
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "content-type",
            },
        )

    ok = preflight("http://localhost:3000")
    assert ok.status_code == 200
    assert ok.headers["access-control-allow-origin"] == "http://localhost:3000"

    bad = preflight("https://evil.example")
    assert "access-control-allow-origin" not in bad.headers
