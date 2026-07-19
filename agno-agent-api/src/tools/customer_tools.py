from typing import Any

from src.tools.tools_api_client import ToolsApiClient


async def get_customer(client: ToolsApiClient, phone: str) -> Any:
    return await client.get_customer_by_phone(phone)
