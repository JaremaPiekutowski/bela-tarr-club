from django.conf import settings
from django.contrib.auth.hashers import make_password
from django.db import models


class Event(models.Model):
    title = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True)
    description = models.TextField(blank=True)
    date = models.DateField()
    time = models.TimeField()
    max_places = models.PositiveIntegerField()
    signup_start = models.DateTimeField()
    signup_end = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["date", "time"]

    def __str__(self) -> str:
        return f"{self.title} ({self.date})"

    def remaining_places(self) -> int:
        return max(0, self.max_places - self.signups.count())

    def signup_link(self) -> str:
        base = getattr(settings, "FRONTEND_URL", "").rstrip("/")
        return f"{base}/signuplist/{self.slug}" if base else f"/signuplist/{self.slug}"


class EventSignup(models.Model):
    event = models.ForeignKey(
        Event, on_delete=models.CASCADE, related_name="signups"
    )
    name = models.CharField(max_length=255)
    email = models.EmailField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["event", "email"],
                condition=models.Q(email__isnull=False) & ~models.Q(email=""),
                name="unique_event_email_when_provided",
            )
        ]

    def __str__(self) -> str:
        return f"{self.name} → {self.event.title}"


class Post(models.Model):
    title = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True)
    content = models.TextField()
    image = models.ImageField(upload_to="posts/", blank=True, null=True)
    date = models.DateField()
    event = models.ForeignKey(
        Event,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="posts",
    )
    published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-date", "-created_at"]

    def __str__(self) -> str:
        return self.title


class SiteSettings(models.Model):
    about_text = models.TextField(blank=True)
    contact_phone = models.CharField(max_length=50, blank=True)
    contact_email = models.EmailField(blank=True)
    map_embed_url = models.URLField(blank=True)
    directions_text = models.TextField(blank=True)
    site_password = models.CharField(max_length=128)

    class Meta:
        verbose_name = "Site settings"
        verbose_name_plural = "Site settings"

    def __str__(self) -> str:
        return "Site Settings"

    @classmethod
    def get(cls) -> "SiteSettings":
        obj, _ = cls.objects.get_or_create(
            pk=1,
            defaults={"site_password": make_password("changeme")},
        )
        return obj
