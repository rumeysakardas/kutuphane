from fastapi.testclient import TestClient

from app.main import app


def test_saglik_200_doner() -> None:
    cevap = TestClient(app).get("/saglik")
    assert cevap.status_code == 200
    assert cevap.json() == {"durum": "calisiyor"}
