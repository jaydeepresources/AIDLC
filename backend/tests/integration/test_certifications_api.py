"""Integration tests for Certification lifecycle API endpoints (US-102..US-105, US-109)."""

from __future__ import annotations

from fastapi.testclient import TestClient


def _create_employee(client: TestClient, employee_id: str = "EMP-5001", name: str = "Alex Rivera") -> None:
    resp = client.post(
        "/api/v1/employees",
        json={
            "employee_id": employee_id,
            "name": name,
            "email": f"{employee_id.lower()}@example.com",
            "department": "Engineering",
            "role": "Developer",
        },
    )
    assert resp.status_code == 201


def test_create_certification_happy_path_and_derived_statuses(client: TestClient) -> None:
    _create_employee(client, "EMP-5001")
    headers = {"X-Test-Date": "2026-06-15"}

    # Active (> 30 days)
    resp_active = client.post(
        "/api/v1/certifications",
        headers=headers,
        json={
            "employee_id": "EMP-5001",
            "name": "AWS SAA",
            "issuing_authority": "AWS",
            "date_achieved": "2026-01-15",
            "expiration_date": "2026-07-16",
            "remarks": "31 days out",
        },
    )
    assert resp_active.status_code == 201
    assert resp_active.json()["status"] == "Active"

    # Expiring Soon (exactly 30 days)
    resp_soon = client.post(
        "/api/v1/certifications",
        headers=headers,
        json={
            "employee_id": "EMP-5001",
            "name": "CKA",
            "issuing_authority": "CNCF",
            "date_achieved": "2026-01-15",
            "expiration_date": "2026-07-15",
        },
    )
    assert resp_soon.status_code == 201
    assert resp_soon.json()["status"] == "Expiring Soon"

    # In Progress (no expiration_date)
    resp_prog = client.post(
        "/api/v1/certifications",
        headers=headers,
        json={
            "employee_id": "EMP-5001",
            "name": "CISSP",
            "issuing_authority": "ISC2",
            "date_achieved": "2026-06-01",
        },
    )
    assert resp_prog.status_code == 201
    assert resp_prog.json()["status"] == "In Progress"


def test_create_certification_validation_and_conflicts(client: TestClient) -> None:
    _create_employee(client, "EMP-5002")
    _create_employee(client, "EMP-5003", name="Jordan Blake")
    headers = {"X-Test-Date": "2026-06-15"}

    # Unknown employee -> 404
    resp_404 = client.post(
        "/api/v1/certifications",
        headers=headers,
        json={
            "employee_id": "EMP-UNKNOWN",
            "name": "CKA",
            "issuing_authority": "CNCF",
            "date_achieved": "2026-01-01",
        },
    )
    assert resp_404.status_code == 404

    # date_achieved > today -> 400
    resp_future_achieved = client.post(
        "/api/v1/certifications",
        headers=headers,
        json={
            "employee_id": "EMP-5002",
            "name": "CKA",
            "issuing_authority": "CNCF",
            "date_achieved": "2026-06-16",
        },
    )
    assert resp_future_achieved.status_code == 400

    # expiration_date <= date_achieved -> 400
    resp_bad_expiry = client.post(
        "/api/v1/certifications",
        headers=headers,
        json={
            "employee_id": "EMP-5002",
            "name": "CKA",
            "issuing_authority": "CNCF",
            "date_achieved": "2026-05-01",
            "expiration_date": "2026-05-01",
        },
    )
    assert resp_bad_expiry.status_code == 400

    # Create valid cert
    valid_payload = {
        "employee_id": "EMP-5002",
        "name": "Terraform Associate",
        "issuing_authority": "HashiCorp",
        "date_achieved": "2026-05-01",
        "expiration_date": "2027-05-01",
    }
    assert client.post("/api/v1/certifications", headers=headers, json=valid_payload).status_code == 201

    # Duplicate (case-insensitive) for same employee -> 409
    dup_payload = {**valid_payload, "name": "terraform associate", "issuing_authority": "hashicorp"}
    assert client.post("/api/v1/certifications", headers=headers, json=dup_payload).status_code == 409

    # Same name & authority for DIFFERENT employee -> 201
    other_emp_payload = {**valid_payload, "employee_id": "EMP-5003"}
    assert client.post("/api/v1/certifications", headers=headers, json=other_emp_payload).status_code == 201


def test_patch_certification_recalculates_status_and_rejects_status_or_employee(client: TestClient) -> None:
    _create_employee(client, "EMP-5004")
    headers = {"X-Test-Date": "2026-06-15"}

    created = client.post(
        "/api/v1/certifications",
        headers=headers,
        json={
            "employee_id": "EMP-5004",
            "name": "Azure Architect",
            "issuing_authority": "Microsoft",
            "date_achieved": "2026-01-01",
            "expiration_date": "2027-01-01",
        },
    ).json()
    cert_id = created["id"]
    assert created["status"] == "Active"

    # Update expiration_date into 30-day window -> atomically becomes Expiring Soon
    patched = client.patch(
        f"/api/v1/certifications/{cert_id}",
        headers=headers,
        json={"expiration_date": "2026-07-01", "remarks": "Soon"},
    )
    assert patched.status_code == 200
    assert patched.json()["status"] == "Expiring Soon"
    assert patched.json()["remarks"] == "Soon"

    # Reject status edit -> 422
    bad_status = client.patch(
        f"/api/v1/certifications/{cert_id}",
        headers=headers,
        json={"status": "Active"},
    )
    assert bad_status.status_code == 422

    # Reject employee_id reassignment -> 422
    bad_emp = client.patch(
        f"/api/v1/certifications/{cert_id}",
        headers=headers,
        json={"employee_id": "EMP-9999"},
    )
    assert bad_emp.status_code == 422


def test_expire_and_renew_certification_lifecycle(client: TestClient) -> None:
    _create_employee(client, "EMP-5005")
    headers = {"X-Test-Date": "2026-06-15"}

    created = client.post(
        "/api/v1/certifications",
        headers=headers,
        json={
            "employee_id": "EMP-5005",
            "name": "GCP Security",
            "issuing_authority": "Google",
            "date_achieved": "2025-06-01",
            "expiration_date": "2027-06-01",
        },
    ).json()
    cert_id = created["id"]
    assert created["status"] == "Active"

    # Manually expire (US-105)
    expired = client.post(f"/api/v1/certifications/{cert_id}/expire", headers=headers)
    assert expired.status_code == 200
    assert expired.json()["status"] == "Expired"

    # Invalid renewal (past expiration_date) -> 400, status remains Expired
    bad_renew = client.post(
        f"/api/v1/certifications/{cert_id}/renew",
        headers=headers,
        json={
            "date_achieved": "2026-06-01",
            "expiration_date": "2026-06-10",
        },
    )
    assert bad_renew.status_code == 400
    assert client.get(f"/api/v1/certifications/{cert_id}", headers=headers).json()["status"] == "Expired"

    # Valid renewal (US-104) -> clears manually_expired and sets status Active
    renewed = client.post(
        f"/api/v1/certifications/{cert_id}/renew",
        headers=headers,
        json={
            "date_achieved": "2026-06-15",
            "expiration_date": "2028-06-15",
            "remarks": "Renewed for 2 years",
        },
    )
    assert renewed.status_code == 200
    renewed_data = renewed.json()
    assert renewed_data["status"] == "Active"
    assert renewed_data["date_achieved"] == "2026-06-15"
    assert renewed_data["expiration_date"] == "2028-06-15"
    assert renewed_data["remarks"] == "Renewed for 2 years"

    # Expire non-existent -> 404
    assert client.post("/api/v1/certifications/99999/expire", headers=headers).status_code == 404


def test_list_certifications_search_status_and_timeline_filters(client: TestClient) -> None:
    _create_employee(client, "EMP-5006", name="Taylor Swift")
    headers = {"X-Test-Date": "2026-06-15"}

    client.post(
        "/api/v1/certifications",
        headers=headers,
        json={
            "employee_id": "EMP-5006",
            "name": "Alpha Cert",
            "issuing_authority": "Org",
            "date_achieved": "2026-01-01",
            "expiration_date": "2026-07-10",  # 25 days -> Expiring Soon
        },
    )
    client.post(
        "/api/v1/certifications",
        headers=headers,
        json={
            "employee_id": "EMP-5006",
            "name": "Beta Cert",
            "issuing_authority": "Org",
            "date_achieved": "2026-01-01",
            "expiration_date": "2026-08-10",  # 56 days -> Active
        },
    )

    # Filter by status=Expiring Soon
    soon_resp = client.get("/api/v1/certifications", headers=headers, params={"status": "Expiring Soon"})
    assert soon_resp.status_code == 200
    assert [c["name"] for c in soon_resp.json()] == ["Alpha Cert"]

    # Filter by status=Active and timeline=60
    active_60 = client.get(
        "/api/v1/certifications",
        headers=headers,
        params={"status": "Active", "timeline": 60},
    )
    assert active_60.status_code == 200
    assert [c["name"] for c in active_60.json()] == ["Beta Cert"]

    # Search by certification name
    search_resp = client.get("/api/v1/certifications", headers=headers, params={"search": "alpha"})
    assert search_resp.status_code == 200
    assert [c["name"] for c in search_resp.json()] == ["Alpha Cert"]
