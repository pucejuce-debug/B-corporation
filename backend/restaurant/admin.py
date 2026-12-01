from django.contrib import admin
from .models import Dish, RestaurantTable, Reservation, Order, OrderItem

admin.site.register(Dish)
admin.site.register(RestaurantTable)
admin.site.register(Reservation)
admin.site.register(Order)
admin.site.register(OrderItem)