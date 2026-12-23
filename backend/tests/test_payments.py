import os
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

from app.main import app

BODY = {"order_id": "1", "provider_reference": "x", "amount_cents": 100, "signature": "bad"}


class PaymentSecretTests(unittest.TestCase):
    def test_missing_secret_is_refused(self) -> None:
        with patch.dict(os.environ, {"PAYMENT_WEBHOOK_SECRET": ""}):
            response = TestClient(app).post("/api/payments/verify", json=BODY)
        self.assertEqual(response.status_code, 503)

    def test_bad_signature_is_rejected(self) -> None:
        with patch.dict(os.environ, {"PAYMENT_WEBHOOK_SECRET": "test-secret"}):
            response = TestClient(app).post("/api/payments/verify", json=BODY)
        self.assertEqual(response.status_code, 400)
