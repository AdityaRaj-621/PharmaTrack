from django.contrib import admin
from .models import ReturnRequest


@admin.register(ReturnRequest)
class ReturnRequestAdmin(admin.ModelAdmin):

    list_display = ('batch', 'quantity', 'status', 'created_at')

    list_filter = ('status', 'created_at')