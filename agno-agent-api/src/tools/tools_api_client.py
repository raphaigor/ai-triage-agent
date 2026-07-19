import os
from typing import Any

import httpx

from src.schemas.response import ToolCallResult


class ToolsApiClient:
    def __init__(self, base_url: str | None = None, timeout_seconds: float = 5.0) -> None:
        self.base_url = (base_url or os.getenv("TOOLS_API_URL") or "http://localhost:3001").rstrip("/")
        self.timeout_seconds = timeout_seconds
        self.calls: list[ToolCallResult] = []

    def reset_calls(self) -> None:
        self.calls = []

    async def _request(
        self,
        method: str,
        path: str,
        *,
        name: str,
        json: dict[str, Any] | None = None,
    ) -> Any:
        try:
            async with httpx.AsyncClient(base_url=self.base_url, timeout=self.timeout_seconds) as client:
                response = await client.request(method, path, json=json)
            success = 200 <= response.status_code < 300
            self.calls.append(ToolCallResult(name=name, success=success, statusCode=response.status_code))
            if not success:
                return None
            if response.content:
                return response.json()
            return None
        except Exception as exc:
            self.calls.append(ToolCallResult(name=name, success=False, error=str(exc)))
            return None

    async def get_customer_by_phone(self, phone: str) -> Any:
        return await self._request("GET", f"/customers/by-phone/{phone}", name="get_customer")

    async def get_latest_invoice(self, customer_id: str) -> Any:
        return await self._request("GET", f"/financial/latest-invoice/{customer_id}", name="get_latest_invoice")

    async def create_ticket(self, payload: dict[str, Any]) -> Any:
        return await self._request("POST", "/tickets", name="create_ticket", json=payload)

    async def update_ticket_status(self, ticket_id: str, status: str) -> Any:
        return await self._request(
            "PATCH",
            f"/tickets/{ticket_id}/status",
            name="update_ticket_status",
            json={"status": status},
        )

    async def create_interaction(self, payload: dict[str, Any]) -> Any:
        return await self._request("POST", "/interactions", name="create_interaction", json=payload)

    async def process_triage(self, payload: dict[str, Any]) -> Any:
        return await self._request("POST", "/triage/process", name="process_triage", json=payload)
