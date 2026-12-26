# inventory -	Medicines, batches and stock
# suppliers -	Distributor information
# returns -	Expiring medicine return records
# dashboard -	Inventory statistics and alerts

# Model	Purpose
# Medicine -	Stores medicine details
# MedicineBatch -	Stores batch number, expiry and quantity
# Supplier -	Stores distributor details
# ReturnRequest -	Tracks medicines to be returned
# PurchaseOrder -	Tracks medicine reorders


from django.db import models


class Medicine(models.Model):

    name = models.CharField(max_length=200)

    category = models.CharField(max_length=100)

    strength = models.CharField(max_length=50)

    manufacturer = models.CharField(max_length=150)

    unit = models.CharField(max_length=50)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.strength}"



class MedicineBatch(models.Model):

    medicine = models.ForeignKey(
        Medicine,
        on_delete=models.CASCADE,
        related_name='batches'
    )

    supplier = models.ForeignKey(
    'suppliers.Supplier',
    on_delete=models.PROTECT,
    related_name='medicine_batches'
)

    batch_number = models.CharField(max_length=100)

    expiry_date = models.DateField()

    quantity = models.PositiveIntegerField()

    purchase_price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    selling_price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.medicine.name} - {self.batch_number}"

