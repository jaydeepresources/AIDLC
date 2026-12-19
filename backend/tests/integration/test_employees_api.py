"""Integration tests for Employee API endpoints (US-101)."""

from __future__ import annotations

from fastapi.testclient import TestClient


def test_create_and_get_employee_happy_path(client: TestClient) -> None:
    payload = {
        "employee_id": "EMP-2001",
        "name": "Sophia Lee",
        "email": "sophia.lee@example.com",
        "department": "Platform",
        "role": "Staff Engineer",
    }
    create_resp = client.post("/api/v1/employees", json=payload)
    assert create_resp.status_code == 201
    created = create_resp.json()
    assert created["employee_id"] == "EMP-2001"
    assert created["name"] == "Sophia Lee"
    assert created["id"] >= 1
    assert created["created_at_utc"].endswith("Z")
    assert created["updated_at_utc"].endswith("Z")

    get_resp = client.get("/api/v1/employees/EMP-2001")
    assert get_resp.status_code == 200
    assert get_resp.json() == created


def test_create_duplicate_employee_returns_409(client: TestClient) -> None:
    payload = {
        "employee_id": "EMP-2002",
        "name": "Marcus Vance",
        "email": "marcus@example.com",
        "department": "Security",
        "role": "Analyst",
    }
    assert client.post("/api/v1/employees", json=payload).status_code == 201
    dup_resp = client.post("/api/v1/employees", json=payload)
    assert dup_resp.status_code == 409


def test_create_employee_validation_failures_return_422(client: TestClient) -> None:
    resp_blank = client.post(
        "/api/v1/employees",
        json={
            "employee_id": "EMP-2003",
            "name": "   ",
            "email": "valid@example.com",
            "department": "Eng",
            "role": "Dev",
        },
    )
    assert resp_blank.status_code == 422

    resp_email = client.post(
        "/api/v1/employees",
        json={
            "employee_id": "EMP-2004",
            "name": "Valid Name",
            "email": "bad-email",
            "department": "Eng",
            "role": "Dev",
        },
    )
    assert resp_email.status_code == 422


def test_get_unknown_employee_returns_404(client: TestClient) -> None:
    resp = client.get("/api/v1/employees/EMP-DOES-NOT-EXIST")
    assert resp.status_code == 404


def test_list_and_search_employees_ordered_correctly(client: TestClient) -> None:
    employees = [
        {
            "employee_id": "EMP-3002",
            "name": "Zara Ali",
            "email": "zara@example.com",
            "department": "Cloud",
            "role": "Architect",
        },
        {
            "employee_id": "EMP-3003",
            "name": "Aaron Brooks",
            "email": "aaron.b@example.com",
            "department": "Data",
            "role": "Engineer",
        },
        {
            "employee_id": "EMP-3001",
            "name": "Aaron Brooks",
            "email": "aaron.1@example.com",
            "department": "Data",
            "role": "Lead",
        },
    ]
    for emp in employees:
        assert client.post("/api/v1/employees", json=emp).status_code == 201

    all_resp = client.get("/api/v1/employees")
    assert all_resp.status_code == 200
    ids = [e["employee_id"] for e in all_resp.json()]
    assert ids == ["EMP-3001", "EMP-3003", "EMP-3002"]

    search_resp = client.get("/api/v1/employees", params={"search": "zara"})
    assert search_resp.status_code == 200
    assert [e["employee_id"] for e in search_resp.json()] == ["EMP-3002"]

    search_id_resp = client.get("/api/v1/employees", params={"search": "3003"})
    assert search_id_resp.status_code == 200
    assert [e["employee_id"] for e in search_id_resp.json()] == ["EMP-3003"]


def test_patch_employee_updates_fields_and_rejects_employee_id(client: TestClient) -> None:
    client.post(
        "/api/v1/employees",
        json={
            "employee_id": "EMP-4001",
            "name": "Original Name",
            "email": "orig@example.com",
            "department": "Ops",
            "role": "SRE",
        },
    )

    patch_ok = client.patch(
        "/api/v1/employees/EMP-4001",
        json={"department": "Platform Engineering", "role": "Staff SRE"},
    )
    assert patch_ok.status_code == 200
    data = patch_ok.json()
    assert data["department"] == "Platform Engineering"
    assert data["role"] == "Staff SRE"
    assert data["name"] == "Original Name"

    patch_emp_id = client.patch(
        "/api/v1/employees/EMP-4001",
        json={"employee_id": "EMP-9999", "name": "Hacked"},
    )
    assert patch_emp_id.status_code == 422

    patch_empty = client.patch("/api/v1/employees/EMP-4001", json={})
    assert patch_empty.status_code == 422
