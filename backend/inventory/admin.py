from django.contrib import admin
from .models import Medicine, MedicineBatch


@admin.register(Medicine)
class MedicineAdmin(admin.ModelAdmin):

    list_display = ('name', 'category', 'strength', 'manufacturer', 'unit')

    search_fields = ('name', 'manufacturer')


@admin.register(MedicineBatch)
class MedicineBatchAdmin(admin.ModelAdmin):

    list_display = (
        'medicine',
        'batch_number',
        'supplier',
        'expiry_date',
        'quantity',
        'selling_price'
    )

    search_fields = ('batch_number', 'medicine__name')

    list_filter = ('expiry_date',)