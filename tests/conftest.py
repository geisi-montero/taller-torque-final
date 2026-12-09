import re
from pathlib import Path

import pytest
from pytest_html import extras
from selenium import webdriver
from selenium.webdriver.chrome.options import Options

RAIZ = Path(__file__).resolve().parent.parent
CAPTURAS = RAIZ / "screenshots"
URL_APP = (RAIZ / "app" / "index.html").as_uri()


@pytest.fixture
def driver():
    opciones = Options()
    opciones.add_argument("--window-size=1366,900")
    opciones.add_argument("--incognito")
    navegador = webdriver.Chrome(options=opciones)
    navegador.get(URL_APP)
    yield navegador
    navegador.quit()


def pytest_html_report_title(report):
    report.title = "Reporte de pruebas - Taller Torque"


@pytest.hookimpl(hookwrapper=True)
def pytest_runtest_makereport(item, call):
    resultado = yield
    reporte = resultado.get_result()
    if reporte.when != "call":
        return

    navegador = item.funcargs.get("driver")
    if navegador is None:
        return

    CAPTURAS.mkdir(exist_ok=True)
    nombre = re.sub(r"[^\w\-]+", "_", item.name).strip("_")
    navegador.save_screenshot(str(CAPTURAS / f"{nombre}.png"))

    adjuntos = getattr(reporte, "extras", [])
    adjuntos.append(extras.image(navegador.get_screenshot_as_base64()))
    reporte.extras = adjuntos
