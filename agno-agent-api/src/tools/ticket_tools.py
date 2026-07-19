from typing import Any

from src.tools.tools_api_client import ToolsApiClient


async def create_ticket(client: ToolsApiClient, payload: dict[str, Any]) -> Any:
    return await client.create_ticket(payload)


async def update_ticket_status(client: ToolsApiClient, ticket_id: str, status: str) -> Any:
    return await client.update_ticket_status(ticket_id, status)
