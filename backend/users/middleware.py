from django.http import JsonResponse
from django.contrib.auth import get_user_model
from .utils import decode_token

User = get_user_model()


class JWTAuthenticationMiddleware:

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):

        if request.path.startswith("/api/"):

            auth_header = request.headers.get("Authorization")

            if not auth_header:
                return JsonResponse({"error": "Token missing"}, status=401)

            token = auth_header.split(" ")[1]

            try:
                payload = decode_token(token)
                user = User.objects.get(id=payload["user_id"])
                request.user = user
            except:
                return JsonResponse({"error": "Invalid or expired token"}, status=401)

        return self.get_response(request)

