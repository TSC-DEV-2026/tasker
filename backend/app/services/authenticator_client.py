from dataclasses import dataclass

import httpx

from app.core.config import get_settings
from app.core.exceptions import AppError
from app.core.logger import get_logger

logger = get_logger("app.authenticator")


@dataclass
class RemotePerson:
    person_id: int
    cpf: str
    email: str
    full_name: str
    is_active: bool
    auth_version: int


class AuthenticatorClient:
    """Único ponto que chama o autenticador (Auther)."""

    def __init__(self, client: httpx.Client | None = None) -> None:
        self._client = client

    def verify(self, cpf: str, password: str) -> RemotePerson:
        return self._person(self._request("POST", "/auth/verify", {"cpf": cpf, "password": password}))

    def person_state(self, person_id: int) -> RemotePerson:
        data = self._request("GET", f"/people/{person_id}")
        data.setdefault("person_id", person_id)
        return self._person(data)

    def upsert_person(
        self,
        *,
        cpf: str,
        email: str | None,
        full_name: str,
        redirect_url: str,
    ) -> tuple[int, bool]:
        body: dict = {"cpf": cpf, "full_name": full_name, "redirect_url": redirect_url}
        if email:
            body["email"] = email
        data = self._request("POST", "/people", body)
        return int(data["person_id"]), bool(data["created"])

    def forgot_password(self, email: str, redirect_url: str) -> None:
        self._request("POST", "/auth/forgot-password", {"email": email, "redirect_url": redirect_url})

    def reset_password(self, token: str, new_password: str) -> None:
        self._request("POST", "/auth/reset-password", {"token": token, "new_password": new_password})

    def change_password(self, person_id: int, current_password: str, new_password: str) -> None:
        self._request(
            "POST",
            "/auth/change-password",
            {
                "person_id": person_id,
                "current_password": current_password,
                "new_password": new_password,
            },
        )

    @staticmethod
    def _person(data: dict) -> RemotePerson:
        try:
            return RemotePerson(
                person_id=int(data["person_id"]),
                cpf=str(data["cpf"]),
                email=str(data["email"]),
                full_name=str(data["full_name"]),
                is_active=bool(data["is_active"]),
                auth_version=int(data["auth_version"]),
            )
        except (KeyError, TypeError, ValueError):
            raise AppError("Falha no autenticador.", 502) from None

    def _request(self, method: str, path: str, body: dict | None = None) -> dict:
        settings = get_settings()
        url = settings.authenticator_base_url.rstrip("/") + "/api/v1/internal" + path
        headers = {"X-Api-Key": settings.authenticator_api_key}
        client = self._client or httpx.Client(timeout=10.0)
        try:
            response = client.request(method, url, json=body, headers=headers)
        except httpx.HTTPError:
            logger.exception("autenticador indisponível")
            raise AppError("Autenticador indisponível.", 503) from None
        finally:
            if self._client is None:
                client.close()
        return self._read(response)

    @staticmethod
    def _read(response: httpx.Response) -> dict:
        try:
            payload = response.json()
        except ValueError:
            logger.info("autenticador status=%s corpo inválido", response.status_code)
            raise AppError("Falha no autenticador.", 502) from None
        if response.status_code >= 400:
            message = "Falha no autenticador."
            error = payload.get("error") if isinstance(payload, dict) else None
            if isinstance(error, dict) and isinstance(error.get("message"), str):
                message = error["message"]
            raise AppError(message, response.status_code)
        data = payload.get("data") if isinstance(payload, dict) else None
        if data is None:
            return {}
        if not isinstance(data, dict):
            raise AppError("Falha no autenticador.", 502)
        return data


def get_authenticator() -> AuthenticatorClient:
    return AuthenticatorClient()
