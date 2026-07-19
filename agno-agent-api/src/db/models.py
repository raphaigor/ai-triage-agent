from dataclasses import dataclass


@dataclass(frozen=True)
class ConversationRecord:
    id: int
    chat_id: str
    channel: str
    phone: str
    sender_name: str | None


@dataclass(frozen=True)
class MessageRecord:
    id: int
    conversation_id: int
    role: str
    content: str
