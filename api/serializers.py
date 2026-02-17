from django.utils import timezone

from rest_framework import serializers

from .models import Event, EventSignup, Post, SiteSettings


class SiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        fields = [
            "about_text",
            "contact_phone",
            "contact_email",
            "map_embed_url",
            "directions_text",
        ]


class EventListSerializer(serializers.ModelSerializer):
    remaining_places = serializers.SerializerMethodField()
    has_places = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = [
            "slug",
            "title",
            "date",
            "time",
            "max_places",
            "remaining_places",
            "has_places",
        ]

    def get_remaining_places(self, obj: Event) -> int:
        return obj.remaining_places()

    def get_has_places(self, obj: Event) -> bool:
        return obj.remaining_places() > 0


class EventDetailSerializer(serializers.ModelSerializer):
    remaining_places = serializers.SerializerMethodField()
    has_places = serializers.SerializerMethodField()
    signups_open = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = [
            "slug",
            "title",
            "description",
            "date",
            "time",
            "max_places",
            "remaining_places",
            "has_places",
            "signups_open",
        ]

    def get_remaining_places(self, obj: Event) -> int:
        return obj.remaining_places()

    def get_has_places(self, obj: Event) -> bool:
        return obj.remaining_places() > 0

    def get_signups_open(self, obj: Event) -> bool:
        now = timezone.now()
        return obj.signup_start <= now <= obj.signup_end


class EventSignupSerializer(serializers.ModelSerializer):
    class Meta:
        model = EventSignup
        fields = ["name", "email"]


class PostListSerializer(serializers.ModelSerializer):
    content_preview = serializers.SerializerMethodField()
    event_slug = serializers.SerializerMethodField()
    image_url = serializers.SerializerMethodField()

    def get_event_slug(self, obj: Post) -> str | None:
        return obj.event.slug if obj.event else None

    def get_image_url(self, obj: Post) -> str | None:
        if obj.image:
            request = self.context.get("request")
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url
        return None

    class Meta:
        model = Post
        fields = [
            "slug",
            "title",
            "date",
            "image",
            "image_url",
            "content_preview",
            "event_slug",
        ]

    def get_content_preview(self, obj: Post) -> str:
        return obj.content[:200] + "..." if len(obj.content) > 200 else obj.content


class PostDetailSerializer(serializers.ModelSerializer):
    event_slug = serializers.SerializerMethodField()
    image_url = serializers.SerializerMethodField()

    def get_event_slug(self, obj: Post) -> str | None:
        return obj.event.slug if obj.event else None

    def get_image_url(self, obj: Post) -> str | None:
        if obj.image:
            request = self.context.get("request")
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url
        return None

    class Meta:
        model = Post
        fields = [
            "slug",
            "title",
            "content",
            "image",
            "image_url",
            "date",
            "event_slug",
        ]
