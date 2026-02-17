from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .auth import require_site_password
from .models import Event, Post, SiteSettings
from .serializers import (
    EventDetailSerializer,
    EventListSerializer,
    EventSignupSerializer,
    PostDetailSerializer,
    PostListSerializer,
    SiteSettingsSerializer,
)


@api_view(["GET"])
@require_site_password
def settings_view(request):
    site = SiteSettings.get()
    serializer = SiteSettingsSerializer(site)
    return Response(serializer.data)


@api_view(["GET"])
@require_site_password
def event_list_view(request):
    now = timezone.now()
    events = Event.objects.filter(
        signup_end__gte=now,
        signup_start__lte=now,
    ).order_by("date", "time")
    serializer = EventListSerializer(events, many=True)
    return Response(serializer.data)


@api_view(["GET"])
@require_site_password
def next_event_view(request):
    """Next upcoming event for homepage (nearest future, signups open preferred)."""
    now = timezone.now()
    event = (
        Event.objects.filter(signup_end__gte=now, signup_start__lte=now)
        .order_by("date", "time")
        .first()
    )
    if not event:
        event = (
            Event.objects.filter(date__gte=now.date())
            .order_by("date", "time")
            .first()
        )
    if not event:
        return Response(None)
    serializer = EventDetailSerializer(event)
    return Response(serializer.data)


@api_view(["GET"])
@require_site_password
def event_detail_view(request, slug: str):
    try:
        event = Event.objects.get(slug=slug)
    except Event.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)
    serializer = EventDetailSerializer(event)
    return Response(serializer.data)


@api_view(["POST"])
@require_site_password
def event_signup_view(request, slug: str):
    try:
        event = Event.objects.get(slug=slug)
    except Event.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)

    now = timezone.now()
    if now < event.signup_start or now > event.signup_end:
        return Response(
            {"detail": "Signups are closed for this event"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if event.remaining_places() <= 0:
        return Response(
            {"detail": "No places left"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    serializer = EventSignupSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    serializer.save(event=event)
    return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(["GET"])
@require_site_password
def post_list_view(request):
    posts = Post.objects.filter(published=True).order_by("-date", "-created_at")
    page = int(request.GET.get("page", 1))
    per_page = 10
    start = (page - 1) * per_page
    end = start + per_page
    page_posts = posts[start:end]
    serializer = PostListSerializer(
        page_posts, many=True, context={"request": request}
    )
    return Response(
        {
            "results": serializer.data,
            "count": posts.count(),
            "page": page,
            "per_page": per_page,
        }
    )


@api_view(["GET"])
@require_site_password
def post_detail_view(request, slug: str):
    try:
        post = Post.objects.get(slug=slug, published=True)
    except Post.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)
    serializer = PostDetailSerializer(post, context={"request": request})
    return Response(serializer.data)
