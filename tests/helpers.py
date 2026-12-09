import os
import time

from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import Select, WebDriverWait

ESPERA = 5
USUARIO = "admin"
CLAVE = "taller2026"

ORDEN_VALIDA = {
    "cliente": "Juan Perez",
    "placa": "A123456",
    "telefono": "8095551234",
    "descripcion": "Cambio de aceite y revision de frenos",
    "costo": "2500",
    "estado": "Pendiente",
}


def pausa():
    time.sleep(float(os.getenv("PAUSA", "0")))


def esperar_visible(driver, id_elemento):
    return WebDriverWait(driver, ESPERA).until(
        EC.visibility_of_element_located((By.ID, id_elemento))
    )


def esperar_oculto(driver, id_elemento):
    return WebDriverWait(driver, ESPERA).until(
        EC.invisibility_of_element_located((By.ID, id_elemento))
    )


def escribir(driver, id_campo, texto):
    campo = driver.find_element(By.ID, id_campo)
    campo.clear()
    if texto:
        campo.send_keys(texto)
    pausa()


def clic(driver, id_boton):
    driver.find_element(By.ID, id_boton).click()
    pausa()


def texto(driver, id_elemento):
    return driver.find_element(By.ID, id_elemento).text


def iniciar_sesion(driver, usuario=USUARIO, clave=CLAVE):
    escribir(driver, "username", usuario)
    escribir(driver, "password", clave)
    clic(driver, "login-btn")


def entrar_al_taller(driver):
    iniciar_sesion(driver)
    esperar_visible(driver, "app-view")


def llenar_orden(driver, **cambios):
    datos = {**ORDEN_VALIDA, **cambios}
    escribir(driver, "cliente", datos["cliente"])
    escribir(driver, "placa", datos["placa"])
    escribir(driver, "telefono", datos["telefono"])
    escribir(driver, "descripcion", datos["descripcion"])
    escribir(driver, "costo", str(datos["costo"]))
    Select(driver.find_element(By.ID, "estado")).select_by_visible_text(datos["estado"])
    pausa()


def registrar_orden(driver, **cambios):
    llenar_orden(driver, **cambios)
    clic(driver, "guardar-btn")


def filas(driver):
    return driver.find_elements(By.CSS_SELECTOR, "#ordenes-body tr")


def seleccionar_estado(driver, estado):
    Select(driver.find_element(By.ID, "estado")).select_by_visible_text(estado)
    pausa()
