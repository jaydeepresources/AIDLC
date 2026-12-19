"""Full-stack integration tests covering static SPA serving, CORS, and Theme 1 API lifecycle."""

from __future__ import annotations

from pathlib import Path

from fastapi.testclient import TestClient

from app.main import FRONTEND_DIST_DIR


def test_static_frontend_and_spa_fallback(client: TestClient) -> None:
    """Verify built frontend index.html is served at / and non-API routes, while /api/* 404s."""
    index_path: Path = FRONTEND_DIST_DIR / "index.html"
    assert index_path.is_file(), f"Expected built frontend at {index_path}"

    root_resp = client.get("/")
    assert root_resp.status_code == 200
    assert "text/html" in root_resp.headers["content-type"]
    assert '<div id="root">' in root_resp.text

    spa_resp = client.get("/employees/EMP-1001")
    assert spa_resp.status_code == 200
    assert "text/html" in spa_resp.headers["content-type"]
    assert '<div id="root">' in spa_resp.text

    api_not_found = client.get("/api/v1/nonexistent")
    assert api_not_found.status_code == 404
    assert api_not_found.json()["detail"] == "Not Found"


def test_cors_headers_for_local_vite_origins(client: TestClient) -> None:
    """Verify CORS headers allow local Vite dev server origins."""
    for origin in ("http://localhost:5173", "http://127.0.0.1:5173"):
        preflight = client.options(
            "/api/v1/employees",
            headers={
                "Origin": origin,
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "Content-Type",
            },
        )
        assert preflight.status_code == 200
        assert preflight.headers.get("access-control-allow-origin") == origin

        get_resp = client.get("/api/v1/health", headers={"Origin": origin})
        assert get_resp.status_code == 200
        assert get_resp.headers.get("access-control-allow-origin") == origin


def test_full_theme1_api_lifecycle_end_to_end(client: TestClient) -> None:
    """Exercise health, employee registration/edit, and certification create/edit/expire/renew."""
    headers = {"X-Test-Date": "2026-06-15"}

    health = client.get("/api/v1/health")
    assert health.status_code == 200
    assert health.json()["status"] == "ok"

    # 1. Register employee + duplicate conflict + immutable employee_id on PATCH
    emp_payload = {
        "employee_id": "EMP-9001",
        "name": "Jordan Blake",
        "email": "jordan.blake@example.com",
        "department": "Platform Engineering",
        "role": "Staff Engineer",
    }
    create_emp = client.post("/api/v1/employees", json=emp_payload)
    assert create_emp.status_code == 201
    assert create_emp.json()["employee_id"] == "EMP-9001"

    dup_emp = client.post("/api/v1/employees", json=emp_payload)
    assert dup_emp.status_code == 409

    bad_patch_emp = client.patch(
        "/api/v1/employees/EMP-9001",
        json={"employee_id": "EMP-9999", "role": "Principal Engineer"},
    )
    assert bad_patch_emp.status_code == 422

    ok_patch_emp = client.patch(
        "/api/v1/employees/EMP-9001",
        json={"role": "Principal Engineer", "department": "Cloud Platform"},
    )
    assert ok_patch_emp.status_code == 200
    assert ok_patch_emp.json()["role"] == "Principal Engineer"
    assert ok_patch_emp.json()["department"] == "Cloud Platform"

    # 2. Add certification + date validation + PATCH + reject status edit
    bad_cert = client.post(
        "/api/v1/certifications",
        headers=headers,
        json={
            "employee_id": "EMP-9001",
            "name": "Kubernetes CKA",
            "issuing_authority": "CNCF",
            "date_achieved": "2026-06-01",
            "expiration_date": "2026-05-01",
        },
    )
    assert bad_cert.status_code in (400, 422)

    create_cert = client.post(
        "/api/v1/certifications",
        headers=headers,
        json={
            "employee_id": "EMP-9001",
            "name": "Kubernetes CKA",
            "issuing_authority": "CNCF",
            "date_achieved": "2026-01-15",
            "expiration_date": "2026-08-01",
            "remarks": "Initial certification",
        },
    )
    assert create_cert.status_code == 201
    cert = create_cert.json()
    cert_id = cert["id"]
    assert cert["status"] == "Active"

    bad_patch_cert = client.patch(
        f"/api/v1/certifications/{cert_id}",
        headers=headers,
        json={"status": "Expired"},
    )
    assert bad_patch_cert.status_code == 422

    ok_patch_cert = client.patch(
        f"/api/v1/certifications/{cert_id}",
        headers=headers,
        json={"remarks": "Updated remarks"},
    )
    assert ok_patch_cert.status_code == 200
    assert ok_patch_cert.json()["remarks"] == "Updated remarks"

    # 3. Manually expire -> Expired
    expire_resp = client.post(
        f"/api/v1/certifications/{cert_id}/expire",
        headers=headers,
    )
    assert expire_resp.status_code == 200
    assert expire_resp.json()["status"] == "Expired"

    # 4. Renew -> Active (more than 30 days out) and clears manually_expired
    renew_resp = client.post(
        f"/api/v1/certifications/{cert_id}/renew",
        headers=headers,
        json={
            "date_achieved": "2026-06-15",
            "expiration_date": "2027-06-15",
            "remarks": "Renewed for 1 year",
        },
    )
    assert renew_resp.status_code == 200
    renewed = renew_resp.json()
    assert renewed["status"] == "Active"
    assert renewed["remarks"] == "Renewed for 1 year"
