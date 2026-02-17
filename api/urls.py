from django.urls import path

from . import auth, views

urlpatterns = [
    path("auth/", auth.auth_view),
    path("settings/", views.settings_view),
    path("events/", views.event_list_view),
    path("events/next/", views.next_event_view),
    path("events/<slug:slug>/", views.event_detail_view),
    path("events/<slug:slug>/signup/", views.event_signup_view),
    path("posts/", views.post_list_view),
    path("posts/<slug:slug>/", views.post_detail_view),
]
