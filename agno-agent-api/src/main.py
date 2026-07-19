import os

from fastapi import FastAPI

from src.agent.triage_agent import TriageAgent
from src.db.database import init_db
from src.db.repository import AgentRepository
from src.schemas.request import AgentRespondRequest
from src.schemas.response import AgentRespondResponse


app = FastAPI(title="Agno Agent API", version="0.1.0")
repository = AgentRepository()
init_db()


@app.on_event("startup")
async def startup() -> None:
    init_db()


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok", "service": "agno-agent-api"}


@app.post("/agent/respond", response_model=AgentRespondResponse)
async def respond(request: AgentRespondRequest) -> AgentRespondResponse:
    conversation = repository.upsert_conversation(
        chat_id=request.chatId,
        channel=request.channel,
        phone=request.phone,
        sender_name=request.senderName,
    )
    user_message = repository.add_message(conversation.id, "user", request.message)
    history = repository.recent_messages(conversation.id)

    triage_agent = TriageAgent()
    result = await triage_agent.respond(request, history)

    repository.add_message(conversation.id, "assistant", result.responseMessage)
    decision_id = repository.add_decision(
        conversation_id=conversation.id,
        message_id=user_message.id,
        response_message=result.responseMessage,
        decision=result.decision,
    )
    repository.add_tool_calls(
        conversation_id=conversation.id,
        decision_id=decision_id,
        tool_calls=result.toolCalls,
    )
    return result


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "src.main:app",
        host="0.0.0.0",
        port=int(os.getenv("AGNO_AGENT_PORT", "8000")),
        reload=True,
    )
