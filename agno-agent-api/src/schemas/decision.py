from pydantic import BaseModel


class AgentDecision(BaseModel):
    intent: str
    sentiment: str
    urgency: str
    nextAction: str
    requiresHuman: bool = False
