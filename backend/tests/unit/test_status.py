"""Unit tests for US-109 status boundaries and test-date injection."""

from __future__ import annotations

import datetime as dt

import pytest

from app.config import Settings
from app.schemas import CertificationStatus
from app.services.status import derive_certification_status, get_today


class TestDeriveCertificationStatus:
    """Verify deterministic status derivation across all boundary conditions."""

    TODAY = dt.date(2026, 6, 15)

    def test_30_day_boundary_is_expiring_soon(self) -> None:
        expiry = self.TODAY + dt.timedelta(days=30)
        assert (
            derive_certification_status(expiry, manually_expired=False, today=self.TODAY)
            == CertificationStatus.EXPIRING_SOON
        )

    def test_31_day_boundary_is_active(self) -> None:
        expiry = self.TODAY + dt.timedelta(days=31)
        assert (
            derive_certification_status(expiry, manually_expired=False, today=self.TODAY)
            == CertificationStatus.ACTIVE
        )

    def test_expires_today_is_expiring_soon(self) -> None:
        assert (
            derive_certification_status(self.TODAY, manually_expired=False, today=self.TODAY)
            == CertificationStatus.EXPIRING_SOON
        )

    def test_expired_yesterday_is_expired(self) -> None:
        yesterday = self.TODAY - dt.timedelta(days=1)
        assert (
            derive_certification_status(yesterday, manually_expired=False, today=self.TODAY)
            == CertificationStatus.EXPIRED
        )

    def test_no_expiration_date_is_in_progress(self) -> None:
        assert (
            derive_certification_status(None, manually_expired=False, today=self.TODAY)
            == CertificationStatus.IN_PROGRESS
        )

    def test_manually_expired_overrides_future_date(self) -> None:
        future = self.TODAY + dt.timedelta(days=120)
        assert (
            derive_certification_status(future, manually_expired=True, today=self.TODAY)
            == CertificationStatus.EXPIRED
        )

    def test_manually_expired_overrides_in_progress(self) -> None:
        assert (
            derive_certification_status(None, manually_expired=True, today=self.TODAY)
            == CertificationStatus.EXPIRED
        )


class TestGetTodayAndProductionGate:
    """Verify test-date injection and ENV=production gating."""

    def test_env_test_date_used_in_non_production(self, monkeypatch: pytest.MonkeyPatch) -> None:
        monkeypatch.setenv("ENV", "test")
        monkeypatch.setenv("TEST_DATE", "2026-01-10")
        assert get_today() == dt.date(2026, 1, 10)

    def test_override_takes_precedence_over_env(self, monkeypatch: pytest.MonkeyPatch) -> None:
        monkeypatch.setenv("ENV", "test")
        monkeypatch.setenv("TEST_DATE", "2026-01-10")
        assert get_today(test_date_override="2026-02-20") == dt.date(2026, 2, 20)

    def test_invalid_test_date_raises_value_error(self, monkeypatch: pytest.MonkeyPatch) -> None:
        monkeypatch.setenv("ENV", "test")
        with pytest.raises(ValueError, match="Invalid test date"):
            get_today(test_date_override="not-a-date")

    def test_production_rejects_test_date_override(self, monkeypatch: pytest.MonkeyPatch) -> None:
        monkeypatch.setenv("ENV", "production")
        monkeypatch.delenv("TEST_DATE", raising=False)
        with pytest.raises(ValueError, match="ENV=production"):
            get_today(test_date_override="2026-02-20")

    def test_production_settings_rejects_env_test_date(self, monkeypatch: pytest.MonkeyPatch) -> None:
        monkeypatch.setenv("ENV", "production")
        monkeypatch.setenv("TEST_DATE", "2026-02-20")
        with pytest.raises(RuntimeError, match="ENV=production"):
            Settings()
