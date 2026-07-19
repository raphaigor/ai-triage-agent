from pydantic import BaseModel, Field


class AgentRespondRequest(BaseModel):
    channel: str = Field(default="whatsapp")
    chatId: str = Field(min_length=1)
    phone: str = Field(min_length=1)
    senderName: str | None = None
    message: str = Field(min_length=1)
