from selenium.webdriver.common.by import By

from helpers import clic, entrar_al_taller, escribir, esperar_visible, iniciar_sesion, registrar_orden, filas, texto


# ---------- HU1: Iniciar sesión ----------

def test_hu1_login_camino_feliz(driver):
    iniciar_sesion(driver)
    esperar_visible(driver, "app-view")
    assert "admin" in texto(driver, "usuario-activo")
    assert not driver.find_element(By.ID, "login-view").is_displayed()


def test_hu1_login_clave_incorrecta(driver):
    iniciar_sesion(driver, clave="incorrecta")
    esperar_visible(driver, "login-error")
    assert texto(driver, "login-error") == "Usuario o contraseña incorrectos."
    assert not driver.find_element(By.ID, "app-view").is_displayed()


def test_hu1_login_campos_vacios(driver):
    clic(driver, "login-btn")
    esperar_visible(driver, "login-error")
    assert texto(driver, "login-error") == "Ingresa usuario y contraseña."


def test_hu1_login_limite_usuario(driver):
    iniciar_sesion(driver, usuario="a" * 30, clave="x")
    esperar_visible(driver, "login-error")
    assert texto(driver, "login-error") == "Usuario o contraseña incorrectos."

    escribir(driver, "username", "a" * 31)
    clic(driver, "login-btn")
    assert texto(driver, "login-error") == "El usuario no puede tener más de 30 caracteres."


# ---------- HU2: Cerrar sesión ----------

def test_hu2_cerrar_sesion(driver):
    entrar_al_taller(driver)
    clic(driver, "logout-btn")
    esperar_visible(driver, "login-view")
    assert not driver.find_element(By.ID, "app-view").is_displayed()
    assert driver.find_element(By.ID, "username").get_attribute("value") == ""
    assert driver.find_element(By.ID, "password").get_attribute("value") == ""


# ---------- HU10: Conservar la sesión al recargar ----------

def test_hu10_sesion_persiste_al_recargar(driver):
    entrar_al_taller(driver)
    driver.refresh()
    esperar_visible(driver, "app-view")
    assert not driver.find_element(By.ID, "login-view").is_displayed()
