from src.db.database import get_connection
from src.db.models import ConversationRecord, MessageRecord
from src.schemas.decision import AgentDecision
from src.schemas.response import ToolCallResult


class AgentRepository:
    def upsert_conversation(
        self,
        *,
        chat_id: str,
        channel: str,
        phone: str,
        sender_name: str | None,
    ) -> ConversationRecord:
        with get_connection() as conn:
            conn.execute(
                """
                INSERT INTO conversations (chat_id, channel, phone, sender_name)
                VALUES (?, ?, ?, ?)
                ON CONFLICT(chat_id) DO UPDATE SET
                    channel = excluded.channel,
                    phone = excluded.phone,
                    sender_name = COALESCE(excluded.sender_name, conversations.sender_name),
                    updated_at = CURRENT_TIMESTAMP
                """,
                (chat_id, channel, phone, sender_name),
            )
            row = conn.execute(
                "SELECT id, chat_id, channel, phone, sender_name FROM conversations WHERE chat_id = ?",
                (chat_id,),
            ).fetchone()
        return ConversationRecord(
            id=row["id"],
            chat_id=row["chat_id"],
            channel=row["channel"],
            phone=row["phone"],
            sender_name=row["sender_name"],
        )

    def add_message(self, conversation_id: int, role: str, content: str) -> MessageRecord:
        with get_connection() as conn:
            cursor = conn.execute(
                "INSERT INTO messages (conversation_id, role, content) VALUES (?, ?, ?)",
                (conversation_id, role, content),
            )
            row = conn.execute(
                "SELECT id, conversation_id, role, content FROM messages WHERE id = ?",
                (cursor.lastrowid,),
            ).fetchone()
        return MessageRecord(
            id=row["id"],
            conversation_id=row["conversation_id"],
            role=row["role"],
            content=row["content"],
        )

    def recent_messages(self, conversation_id: int, limit: int = 12) -> list[dict[str, str]]:
        with get_connection() as conn:
            rows = conn.execute(
                """
                SELECT role, content, created_at
                FROM messages
                WHERE conversation_id = ?
                ORDER BY id DESC
                LIMIT ?
                """,
                (conversation_id, limit),
            ).fetchall()
        return [
            {"role": row["role"], "content": row["content"], "createdAt": row["created_at"]}
            for row in reversed(rows)
        ]

    def add_decision(
        self,
        *,
        conversation_id: int,
        message_id: int,
        response_message: str,
        decision: AgentDecision,
    ) -> int:
        with get_connection() as conn:
            cursor = conn.execute(
                """
                INSERT INTO decisions (
                    conversation_id,
                    message_id,
                    response_message,
                    intent,
                    sentiment,
                    urgency,
                    next_action,
                    requires_human
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    conversation_id,
                    message_id,
                    response_message,
                    decision.intent,
                    decision.sentiment,
                    decision.urgency,
                    decision.nextAction,
                    int(decision.requiresHuman),
                ),
            )
        return int(cursor.lastrowid)

    def add_tool_calls(
        self,
        *,
        conversation_id: int,
        decision_id: int | None,
        tool_calls: list[ToolCallResult],
    ) -> None:
        with get_connection() as conn:
            conn.executemany(
                """
                INSERT INTO tool_calls (conversation_id, decision_id, name, success, status_code, error)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                [
                    (
                        conversation_id,
                        decision_id,
                        call.name,
                        int(call.success),
                        call.statusCode,
                        call.error,
                    )
                    for call in tool_calls
                ],
            )
