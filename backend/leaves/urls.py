from django.urls import path
from .views import LeaveListView, LeaveCreateView, LeaveDetailView, LeaveUpdateView, LeaveUpdateStatusView

urlpatterns = [
    path('', LeaveListView.as_view(), name='leave-list'),
    path('create/', LeaveCreateView.as_view(), name='leave-create'),
    path('<int:leave_id>/', LeaveDetailView.as_view(), name='leave-detail'),
    path('<int:leave_id>/update/', LeaveUpdateView.as_view(), name='leave-update'),
    path('<int:leave_id>/status/', LeaveUpdateStatusView.as_view(), name='leave-update-status'),
]
