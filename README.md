# Taller Torque - Proyecto Final de Programación III

Sistema web de gestión de órdenes de servicio para un taller mecánico (HTML, CSS y JavaScript), con pruebas automatizadas hechas con Selenium WebDriver, Python, pytest y pytest-html. Proyecto individual desarrollado con la metodología Agile-Scrum.

## Requisitos

- Python 3.10 o superior
- Google Chrome instalado
- Internet la primera vez (Selenium descarga el driver de Chrome)

## Cómo ejecutar las pruebas (Windows, PowerShell)

```powershell
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
pytest
```

Al terminar se generan:

- `reports/reporte.html`: reporte con el resultado de cada prueba y su captura
- `screenshots/`: una captura por cada escenario

Para ver la ejecución más despacio (por ejemplo, al grabar el video):

```powershell
$env:PAUSA = "1"
pytest
```

## La aplicación

Se abre desde `app/index.html`. Credenciales de prueba: usuario `admin`, contraseña `taller2026`.

| Campo | Regla |
|---|---|
| Cliente | obligatorio, máximo 60 caracteres |
| Placa | una letra y 6 números (A123456) |
| Teléfono | 10 dígitos |
| Descripción | obligatoria, máximo 200 caracteres |
| Costo estimado | entre RD$ 100 y RD$ 500,000 |
| Estado | Pendiente, En reparación o Entregado |

## Historias de usuario del Release 1

Las historias están en el tablero de Jira (enlace en la entrega).

| Historia | Épica | Puntos | Pruebas |
|---|---|---|---|
| HU1 Iniciar sesión | E1 Acceso y seguridad | 3 | `tests/test_acceso.py` (`test_hu1_*`) |
| HU2 Cerrar sesión | E1 Acceso y seguridad | 1 | `tests/test_acceso.py` (`test_hu2_*`) |
| HU3 Registrar orden de servicio | E2 Registro de órdenes | 5 | `tests/test_ordenes.py` (`test_hu3_*`) |
| HU4 Validar los datos del formulario | E2 Registro de órdenes | 3 | `tests/test_ordenes.py` (`test_hu4_*`) |
| HU5 Listar órdenes y ver el contador | E3 Consulta de órdenes | 2 | `tests/test_ordenes.py` (`test_hu5_*`) |
| HU6 Buscar órdenes | E3 Consulta de órdenes | 2 | `tests/test_ordenes.py` (`test_hu6_*`) |
| HU7 Editar orden | E4 Actualización y persistencia | 3 | `tests/test_ordenes.py` (`test_hu7_*`) |
| HU8 Cambiar el estado de una orden | E4 Actualización y persistencia | 2 | `tests/test_ordenes.py` (`test_hu8_*`) |
| HU9 Eliminar orden con confirmación | E4 Actualización y persistencia | 3 | `tests/test_ordenes.py` (`test_hu9_*`) |
| HU10 Conservar los datos al recargar | E4 Actualización y persistencia | 3 | `tests/test_acceso.py` y `tests/test_ordenes.py` (`test_hu10_*`) |

Cada historia tiene prueba de camino feliz, negativa y de límites.

## Estructura

```
app/            página del taller
tests/          pruebas con Selenium (conftest.py, helpers.py, test_acceso.py, test_ordenes.py)
screenshots/    capturas automáticas
reports/        reporte HTML
```
