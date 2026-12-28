import json
import os
from typing import Any

try:
    from upstash_redis import Redis as UpstashRedis
except ImportError:  # pragma: no cover - optional dependency fallback
    UpstashRedis = None  # type: ignore[assignment]


_redis_client: Any = None
_redis_config_loaded: tuple[str, str] | None = None


def get_default_ttl_seconds() -> int:
    raw = os.getenv("REDIS_CACHE_TTL_SECONDS", "300")
    try:
        return max(1, int(raw))
    except ValueError:
        return 300


def get_redis_client() -> Any:
    global _redis_client, _redis_config_loaded

    rest_url = os.getenv("UPSTASH_REDIS_REST_URL", "").strip()
    rest_token = os.getenv("UPSTASH_REDIS_REST_TOKEN", "").strip()
    if not rest_url or not rest_token or UpstashRedis is None:
        return None

    config = (rest_url, rest_token)
    if _redis_client is not None and _redis_config_loaded == config:
        return _redis_client

    _redis_config_loaded = config
    _redis_client = UpstashRedis.from_env()
    return _redis_client


def get_cache_status() -> str:
    client = get_redis_client()
    if client is None:
        return "disabled"
    try:
        return "connected" if client.ping() else "unavailable"
    except Exception:
        return "unavailable"


def cache_get(key: str) -> Any:
    client = get_redis_client()
    if client is None:
        return None
    try:
        raw = client.get(key)
        if raw is None:
            return None
        return json.loads(raw)
    except Exception:
        return None


def cache_set(key: str, value: Any, ttl_seconds: int | None = None) -> bool:
    client = get_redis_client()
    if client is None:
        return False
    ttl = get_default_ttl_seconds() if ttl_seconds is None else max(1, ttl_seconds)
    try:
        client.setex(key, ttl, json.dumps(value))
        return True
    except Exception:
        return False


def cache_delete(key: str) -> bool:
    client = get_redis_client()
    if client is None:
        return False
    try:
        client.delete(key)
        return True
    except Exception:
        return False
