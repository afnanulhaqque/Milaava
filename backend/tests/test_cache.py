import json
import unittest
from unittest.mock import patch

from backend.app import cache


class FakeRedis:
    def __init__(self) -> None:
        self.store: dict[str, str] = {}

    def ping(self) -> bool:
        return True

    def get(self, key: str) -> str | None:
        return self.store.get(key)

    def setex(self, key: str, ttl: int, value: str) -> bool:
        self.store[key] = value
        return True

    def delete(self, key: str) -> int:
        return 1 if self.store.pop(key, None) is not None else 0


class CacheTests(unittest.TestCase):
    def test_disabled_when_no_upstash_env(self) -> None:
        with patch.dict(
            "os.environ",
            {"UPSTASH_REDIS_REST_URL": "", "UPSTASH_REDIS_REST_TOKEN": ""},
            clear=False,
        ):
            self.assertIsNone(cache.get_redis_client())
            self.assertEqual(cache.get_cache_status(), "disabled")
            self.assertIsNone(cache.cache_get("missing"))
            self.assertFalse(cache.cache_set("key", {"a": 1}))
            self.assertFalse(cache.cache_delete("key"))

    def test_set_get_delete_with_client(self) -> None:
        fake = FakeRedis()
        with patch.object(cache, "get_redis_client", return_value=fake):
            self.assertEqual(cache.get_cache_status(), "connected")
            self.assertTrue(cache.cache_set("item:1", {"ok": True}, ttl_seconds=60))
            self.assertEqual(json.loads(fake.store["item:1"]), {"ok": True})
            self.assertEqual(cache.cache_get("item:1"), {"ok": True})
            self.assertTrue(cache.cache_delete("item:1"))
            self.assertIsNone(cache.cache_get("item:1"))
