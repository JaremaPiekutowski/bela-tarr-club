import hashlib
import hmac
import json
from functools import wraps

from django.conf import settings
from django.contrib.auth.hashers import check_password
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from .models import SiteSettings

AUTH_COOKIE_NAME = "site_access"
PASSWORD_HEADER = "X-Site-Password"


def _get_stored_password_hash() -> str:
    site = SiteSettings.get()
    return site.site_password


def _verify_password(password: str) -> bool:
    stored = _get_stored_password_hash()
    return check_password(password, stored)


def _make_token(stored_hash: str) -> str:
    secret = settings.SECRET_KEY.encode()
    return hmac.new(secret, stored_hash.encode(), hashlib.sha256).hexdigest()


def _verify_token(token: str) -> bool:
    stored_hash = _get_stored_password_hash()
    expected = _make_token(stored_hash)
    return hmac.compare_digest(token, expected)


def _get_password_from_request(request):
    token = request.COOKIES.get(AUTH_COOKIE_NAME)
    if token and _verify_token(token):
        return True
    password = request.headers.get(PASSWORD_HEADER)
    if password and _verify_password(password):
        return True
    return False


def require_site_password(view_func):
    """Decorator that requires valid site password (cookie or header)."""

    @wraps(view_func)
    def wrapper(request, *args, **kwargs):
        if _get_password_from_request(request):
            return view_func(request, *args, **kwargs)
        return JsonResponse(
            {"detail": "Authentication required"},
            status=401,
        )

    return wrapper


@csrf_exempt
@require_http_methods(["POST"])
def auth_view(request):
    """Verify password and set cookie."""
    try:
        data = json.loads(request.body) if request.body else {}
    except json.JSONDecodeError:
        return JsonResponse({"detail": "Invalid JSON"}, status=400)

    password = data.get("password")
    if not password:
        return JsonResponse({"detail": "Password required"}, status=400)

    if not _verify_password(password):
        return JsonResponse({"detail": "Invalid password"}, status=401)

    stored_hash = _get_stored_password_hash()
    token = _make_token(stored_hash)
    response = JsonResponse({"ok": True})
    response.set_cookie(
        AUTH_COOKIE_NAME,
        token,
        max_age=60 * 60 * 24 * 7,  # 7 days
        httponly=True,
        samesite="Lax",
        secure=not settings.DEBUG,
    )
    return response
