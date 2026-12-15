from typing import Optional, Dict
from app.models.schemas import Unit


# In-memory storage for units
# In production, this would be a database
UNITS_DB: Dict[str, Unit] = {
    "suite-premium": Unit(
        id="suite-premium",
        name="Suíte Premium (Quarto 05)",
        timezone="America/Sao_Paulo",
        airbnb_ics_url=None,  # To be configured
        booking_ics_url=None,  # configure via variável de ambiente (link privado, não versionar)
        currency="BRL"
    ),
    "quarto-familia": Unit(
        id="quarto-familia",
        name="Quarto Família (Quarto 04)",
        timezone="America/Sao_Paulo",
        airbnb_ics_url=None,  # To be configured
        # Note: This URL uses /export?t= format (query param) instead of /export/t/ - both formats are valid
        booking_ics_url=None,  # configure via variável de ambiente (link privado, não versionar)
        currency="BRL"
    ),
    "quarto-duplo": Unit(
        id="quarto-duplo",
        name="Quarto com Duas Camas (Quarto 03)",
        timezone="America/Sao_Paulo",
        airbnb_ics_url=None,  # To be configured
        booking_ics_url=None,  # configure via variável de ambiente (link privado, não versionar)
        currency="BRL"
    ),
    "quarto-casal": Unit(
        id="quarto-casal",
        name="Quarto Casal (Quarto 02)",
        timezone="America/Sao_Paulo",
        airbnb_ics_url=None,  # To be configured
        booking_ics_url=None,  # configure via variável de ambiente (link privado, não versionar)
        currency="BRL"
    ),
    "quarto-standard": Unit(
        id="quarto-standard",
        name="Quarto Standard (Quarto 01)",
        timezone="America/Sao_Paulo",
        airbnb_ics_url=None,  # To be configured
        booking_ics_url=None,  # configure via variável de ambiente (link privado, não versionar)
        currency="BRL"
    ),
    # For testing - whole house
    "casa-completa": Unit(
        id="casa-completa",
        name="Casa Completa",
        timezone="America/Sao_Paulo",
        airbnb_ics_url=None,  # To be configured
        booking_ics_url=None,  # configure via variável de ambiente (link privado, não versionar)
        currency="BRL"
    )
}


class UnitsRepository:
    """Repository for managing units"""
    
    def get_unit(self, unit_id: str) -> Optional[Unit]:
        """Get a unit by ID"""
        return UNITS_DB.get(unit_id)
    
    def list_units(self) -> list[Unit]:
        """List all units"""
        return list(UNITS_DB.values())
