from typing import Any

from src.tools.tools_api_client import ToolsApiClient


async def get_latest_invoice(client: ToolsApiClient, customer_id: str) -> Any:
    return await client.get_latest_invoice(customer_id)
