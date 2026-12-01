# Bcorp restaurant

Responsive React + Tailwind frontend for the Django REST API included in `backend/restaurant`.

## Run the frontend

```bash
npm install
cp .env.example .env
npm run dev
```

Set `VITE_API_URL` in `.env` to the URL where the Django app's routes are mounted. For example, use `http://localhost:8000/api` if Django includes the app under `/api/`. The frontend calls:

| Method | Route | Use |
| --- | --- | --- |
| `GET`, `POST` | `/dishes/` | Show menu and create a dish |
| `GET`, `POST` | `/tables/` | Show tables and add a table |
| `GET`, `POST` | `/reservations/` | Find booked slots and reserve a table |
| `GET`, `POST` | `/orders/` | Show orders and place an order |
| `PATCH` | `/orders/{id}/status/` | Move an order through kitchen statuses |

The browser must be allowed to make cross-origin requests by the Django deployment when the frontend and API use different origins.

## Included backend source

`backend/restaurant` contains the Django app files from the supplied archive, including models, serializers, views, URL routes, permissions, and migrations. The archive did not include a Django project (`manage.py`, settings, root URL configuration, or dependency manifest), so this folder is the app module rather than a standalone backend server.

## Roles and security

The role tabs are presentation views, not sign-in. The supplied API app has no registration or authentication endpoints, and its staff/cook permission is applied only to order-status updates. The API's menu, table, reservation, and order views do not declare role permissions. The backend must enforce authentication and authorization on every protected endpoint; hiding a frontend control is not a security boundary. The kitchen status action relies on the server's `403` response when the current request lacks permission.

The supplied API also has no endpoint for checking table availability by date and time. The UI filters slots using the reservations list, while the backend serializer remains responsible for rejecting conflicting reservations when a booking is submitted.

## Build

```bash
npm run build
```
