from django.contrib.auth.hashers import make_password
from django.test import Client, TestCase
from django.utils import timezone

from .models import Event, EventSignup, Post, SiteSettings


class EventModelTests(TestCase):
    def test_remaining_places(self):
        event = Event.objects.create(
            title="Test Film",
            slug="test-film",
            date=timezone.now().date(),
            time=timezone.now().time(),
            max_places=2,
            signup_start=timezone.now(),
            signup_end=timezone.now() + timezone.timedelta(days=1),
        )
        self.assertEqual(event.remaining_places(), 2)

        EventSignup.objects.create(event=event, name="Alice")
        self.assertEqual(event.remaining_places(), 1)

        EventSignup.objects.create(event=event, name="Bob")
        self.assertEqual(event.remaining_places(), 0)

    def test_signup_link(self):
        event = Event.objects.create(
            title="Test",
            slug="test",
            date=timezone.now().date(),
            time=timezone.now().time(),
            max_places=1,
            signup_start=timezone.now(),
            signup_end=timezone.now() + timezone.timedelta(days=1),
        )
        link = event.signup_link()
        self.assertIn("/signuplist/test", link)


class SiteSettingsTests(TestCase):
    def test_get_creates_default(self):
        settings_obj = SiteSettings.get()
        self.assertIsNotNone(settings_obj)
        self.assertTrue(settings_obj.site_password.startswith("pbkdf2_"))


class AuthAPITests(TestCase):
    def setUp(self):
        site = SiteSettings.get()
        site.site_password = make_password("testpass")
        site.save()
        self.client = Client()

    def test_auth_invalid_password(self):
        response = self.client.post(
            "/api/auth/",
            data='{"password": "wrong"}',
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 401)

    def test_auth_valid_password(self):
        response = self.client.post(
            "/api/auth/",
            data='{"password": "testpass"}',
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertIn("ok", response.json())
