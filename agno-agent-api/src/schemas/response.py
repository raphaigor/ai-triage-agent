from pydantic import BaseModel

from src.schemas.decision import AgentDecision


class ToolCallResult(BaseModel):
    name: str
    success: bool
    statusCode: int | None = None
    error: str | None = None


class AgentRespondResponse(BaseModel):
    processed: bool
    chatId: str
    responseMessage: str
    decision: AgentDecision
    toolCalls: list[ToolCallResult] = []
