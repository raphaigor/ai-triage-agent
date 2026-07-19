from typing import Any

from src.tools.tools_api_client import ToolsApiClient


async def create_interaction(client: ToolsApiClient, payload: dict[str, Any]) -> Any:
    return await client.create_interaction(payload)
