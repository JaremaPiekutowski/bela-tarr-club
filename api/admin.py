from django.contrib import admin
from django.contrib.auth.hashers import make_password
from django.utils.html import format_html

from .models import Event, EventSignup, Post, SiteSettings


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    def save_model(self, request, obj, form, change):
        if "site_password" in form.changed_data and not form.cleaned_data[
            "site_password"
        ].startswith("pbkdf2_"):
            obj.site_password = make_password(form.cleaned_data["site_password"])
        super().save_model(request, obj, form, change)

    def has_add_permission(self, request) -> bool:
        return not SiteSettings.objects.exists()

    def has_delete_permission(self, request, obj=None) -> bool:
        return False


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ["title", "date", "time", "max_places", "signup_link_display"]
    list_filter = ["date"]
    search_fields = ["title"]
    prepopulated_fields = {"slug": ("title",)}
    readonly_fields = ["signup_link_display", "created_at", "updated_at"]

    def signup_link_display(self, obj: Event) -> str:
        url = obj.signup_link()
        return format_html('<a href="{}" target="_blank" rel="noopener">{}</a>', url, url)

    signup_link_display.short_description = "Signup link"


@admin.register(EventSignup)
class EventSignupAdmin(admin.ModelAdmin):
    list_display = ["name", "event", "email", "created_at"]
    list_filter = ["event"]
    search_fields = ["name", "email"]


@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    list_display = ["title", "date", "published", "event"]
    list_filter = ["published", "date"]
    search_fields = ["title"]
    prepopulated_fields = {"slug": ("title",)}


