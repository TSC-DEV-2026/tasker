from tests.conftest import PASSWORD, auth_header, create_collaborator, login, new_cpf, register_admin


def test_login_valid(client, unique):
    session = register_admin(client, unique)
    assert session["access_token"]
    assert session["refresh_token"]
    assert session["user"]["role"] == "ADMIN"
    assert len(session["user"]["cpf"]) == 11


def test_login_accepts_masked_cpf(client, unique):
    session = register_admin(client, unique)
    cpf = session["user"]["cpf"]
    masked = f"{cpf[:3]}.{cpf[3:6]}.{cpf[6:9]}-{cpf[9:]}"
    assert login(client, masked).status_code == 200


def test_login_invalid(client):
    response = login(client, "00000000000", "errada123")
    assert response.status_code == 401
    assert response.json()["message"] == "CPF ou senha inválidos."


def test_login_person_without_tasker_user(client, fake_authenticator):
    cpf = new_cpf()
    fake_authenticator.add_person(cpf, "Sem acesso")
    response = login(client, cpf)
    assert response.status_code == 403


def test_refresh_valid(client, unique):
    session = register_admin(client, unique)
    response = client.post("/auth/refresh", json={"refresh_token": session["refresh_token"]})
    assert response.status_code == 200
    assert response.json()["access_token"]
    assert response.json()["refresh_token"] != session["refresh_token"]


def test_refresh_invalid(client):
    response = client.post("/auth/refresh", json={"refresh_token": "token-invalido"})
    assert response.status_code == 401
    assert "login" in response.json()["message"].lower()


def test_cpf_unique(client, unique):
    session = register_admin(client, unique)
    payload = {"cpf": session["user"]["cpf"], "name": "Outro", "role": "COLLABORATOR"}
    response = client.post("/users", json=payload, headers=auth_header(session["access_token"]))
    assert response.status_code == 409
    assert "CPF" in response.json()["message"]


def test_collaborator_list_hides_cpf(client, unique):
    admin = register_admin(client, unique)
    collab = create_collaborator(client, admin["access_token"], unique)
    as_admin = client.get("/users", headers=auth_header(admin["access_token"])).json()
    as_collab = client.get("/users", headers=auth_header(collab["access_token"])).json()
    assert all("cpf" in item for item in as_admin)
    assert all("cpf" not in item for item in as_collab)


def test_admin_can_change_user_role(client, unique):
    admin = register_admin(client, unique)
    collab = create_collaborator(client, admin["access_token"], unique)
    user_id = collab["user"]["id"]
    response = client.patch(
        f"/users/{user_id}",
        json={"role": "ADMIN", "name": "Novo Nome"},
        headers=auth_header(admin["access_token"]),
    )
    assert response.status_code == 200, response.text
    assert response.json()["role"] == "ADMIN"
    assert response.json()["name"] == "Novo Nome"


def test_collaborator_cannot_update_user(client, unique):
    admin = register_admin(client, unique)
    collab = create_collaborator(client, admin["access_token"], unique)
    response = client.patch(
        f"/users/{collab['user']['id']}",
        json={"role": "ADMIN"},
        headers=auth_header(collab["access_token"]),
    )
    assert response.status_code == 403


def test_deactivated_user_loses_session(client, unique):
    admin = register_admin(client, unique)
    collab = create_collaborator(client, admin["access_token"], unique)
    response = client.patch(
        f"/users/{collab['user']['id']}",
        json={"is_active": False},
        headers=auth_header(admin["access_token"]),
    )
    assert response.status_code == 200, response.text
    assert client.get("/auth/me", headers=auth_header(collab["access_token"])).status_code == 401
    assert client.post("/auth/refresh", json={"refresh_token": collab["refresh_token"]}).status_code == 401
    assert login(client, collab["user"]["cpf"]).status_code == 403


def test_user_can_change_own_password(client, unique):
    admin = register_admin(client, unique)
    collab = create_collaborator(client, admin["access_token"], unique)
    response = client.post(
        "/auth/change-password",
        json={"current_password": PASSWORD, "new_password": "novaSenha9"},
        headers=auth_header(collab["access_token"]),
    )
    assert response.status_code == 200, response.text
    assert client.get("/auth/me", headers=auth_header(collab["access_token"])).status_code == 401

    assert login(client, collab["user"]["cpf"]).status_code == 401
    assert login(client, collab["user"]["cpf"], "novaSenha9").status_code == 200


def test_change_password_rejects_wrong_current(client, unique):
    admin = register_admin(client, unique)
    response = client.post(
        "/auth/change-password",
        json={"current_password": "errada123", "new_password": "novaSenha9"},
        headers=auth_header(admin["access_token"]),
    )
    assert response.status_code == 400
    assert "atual" in response.json()["message"].lower()


def test_logout_revokes_only_this_session(client, unique):
    admin = register_admin(client, unique)
    other = login(client, admin["user"]["cpf"]).json()
    response = client.post("/auth/logout", json={"refresh_token": admin["refresh_token"]})
    assert response.status_code == 200
    assert client.post("/auth/refresh", json={"refresh_token": admin["refresh_token"]}).status_code == 401
    assert client.post("/auth/refresh", json={"refresh_token": other["refresh_token"]}).status_code == 200


def test_logout_all_revokes_every_session(client, unique):
    admin = register_admin(client, unique)
    other = login(client, admin["user"]["cpf"]).json()
    response = client.post("/auth/logout-all", headers=auth_header(admin["access_token"]))
    assert response.status_code == 200, response.text
    assert client.get("/auth/me", headers=auth_header(other["access_token"])).status_code == 401
    assert client.post("/auth/refresh", json={"refresh_token": admin["refresh_token"]}).status_code == 401
    assert client.post("/auth/refresh", json={"refresh_token": other["refresh_token"]}).status_code == 401


def test_refresh_fails_when_password_changed_elsewhere(client, unique, fake_authenticator):
    admin = register_admin(client, unique)
    fake_authenticator.people[admin["user"]["cpf"]]["auth_version"] += 1
    assert client.post("/auth/refresh", json={"refresh_token": admin["refresh_token"]}).status_code == 401
