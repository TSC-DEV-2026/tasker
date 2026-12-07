from collections.abc import Generator
from itertools import count
from random import randint
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from main import app
from app.core.exceptions import AppError
from app.models.user import UserRole
from app.services.authenticator_client import RemotePerson

PASSWORD = "senha1234"


class FakeAuthenticator:
    """Auther em memória: CPF -> pessoa, com senha e auth_version."""

    def __init__(self) -> None:
        self.people: dict[str, dict] = {}
        self._ids = count(randint(10**8, 2 * 10**9))

    def add_person(self, cpf: str, full_name: str, password: str = PASSWORD) -> int:
        person_id = next(self._ids)
        self.people[cpf] = {
            "person_id": person_id,
            "cpf": cpf,
            "email": f"{cpf}@exemplo.com",
            "full_name": full_name,
            "password": password,
            "is_active": True,
            "auth_version": 1,
        }
        return person_id

    def _by_id(self, person_id: int) -> dict:
        for person in self.people.values():
            if person["person_id"] == person_id:
                return person
        raise AppError("Pessoa não encontrada", 404)

    @staticmethod
    def _remote(person: dict) -> RemotePerson:
        return RemotePerson(
            person_id=person["person_id"],
            cpf=person["cpf"],
            email=person["email"],
            full_name=person["full_name"],
            is_active=person["is_active"],
            auth_version=person["auth_version"],
        )

    def verify(self, cpf: str, password: str) -> RemotePerson:
        person = self.people.get(cpf)
        if person is None or person["password"] != password:
            raise AppError("CPF ou senha inválidos", 401)
        return self._remote(person)

    def person_state(self, person_id: int) -> RemotePerson:
        return self._remote(self._by_id(person_id))

    def upsert_person(self, *, cpf: str, email: str | None, full_name: str, redirect_url: str) -> tuple[int, bool]:
        if cpf in self.people:
            return self.people[cpf]["person_id"], False
        return self.add_person(cpf, full_name), True

    def forgot_password(self, email: str, redirect_url: str) -> None:
        return None

    def reset_password(self, token: str, new_password: str) -> None:
        return None

    def change_password(self, person_id: int, current_password: str, new_password: str) -> None:
        person = self._by_id(person_id)
        if person["password"] != current_password:
            raise AppError("Senha atual incorreta", 400)
        person["password"] = new_password
        person["auth_version"] += 1


FAKE_AUTHENTICATOR = FakeAuthenticator()


@pytest.fixture(autouse=True)
def fake_authenticator(monkeypatch) -> FakeAuthenticator:
    monkeypatch.setattr("app.services.auth_service.get_authenticator", lambda: FAKE_AUTHENTICATOR)
    return FAKE_AUTHENTICATOR


@pytest.fixture
def client() -> Generator[TestClient, None, None]:
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def unique() -> str:
    return uuid4().hex[:10]


def new_cpf() -> str:
    return str(uuid4().int)[:11]


def login(client: TestClient, cpf: str, password: str = PASSWORD):
    return client.post("/auth/login", json={"cpf": cpf, "password": password})


def register_admin(client: TestClient, unique: str) -> dict:
    from app.db.session import SessionLocal
    from app.services.auth_service import AuthService

    cpf = new_cpf()
    db = SessionLocal()
    try:
        AuthService(db, FAKE_AUTHENTICATOR).create_admin(name=f"Admin {unique}", cpf=cpf)
    finally:
        db.close()

    response = login(client, cpf)
    assert response.status_code == 200, response.text
    return response.json()


def auth_header(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def create_collaborator(client: TestClient, admin_token: str, unique: str, suffix: str = "c") -> dict:
    cpf = new_cpf()
    payload = {
        "cpf": cpf,
        "name": f"Colaborador {suffix} {unique}",
        "email": f"{cpf}@exemplo.com",
        "role": UserRole.COLLABORATOR.value,
    }
    response = client.post("/users", json=payload, headers=auth_header(admin_token))
    assert response.status_code == 201, response.text
    response = login(client, cpf)
    assert response.status_code == 200, response.text
    return response.json()
