from __future__ import annotations

import json
import os
import re
from typing import Any

from src.agent.instructions import SYSTEM_INSTRUCTIONS
from src.schemas.decision import AgentDecision
from src.schemas.request import AgentRespondRequest
from src.schemas.response import AgentRespondResponse
from src.tools.tools_api_client import ToolsApiClient


class TriageAgent:
    def __init__(self, tools_client: ToolsApiClient | None = None) -> None:
        self.tools_client = tools_client or ToolsApiClient()
        self.agno_agent = self._build_agno_agent()

    def _build_agno_agent(self) -> Any | None:
        provider = os.getenv("AGNO_MODEL_PROVIDER", "openai").lower()
        model_id = os.getenv("AGNO_MODEL_ID", "gpt-4o-mini")
        try:
            from agno.agent import Agent

            if provider == "anthropic" and os.getenv("ANTHROPIC_API_KEY"):
                from agno.models.anthropic import Claude

                return Agent(model=Claude(id=model_id), instructions=SYSTEM_INSTRUCTIONS)
            if provider == "openai" and os.getenv("OPENAI_API_KEY"):
                from agno.models.openai import OpenAIChat

                return Agent(model=OpenAIChat(id=model_id), instructions=SYSTEM_INSTRUCTIONS)
        except Exception:
            return None
        return None

    async def respond(
        self,
        request: AgentRespondRequest,
        history: list[dict[str, str]],
    ) -> AgentRespondResponse:
        self.tools_client.reset_calls()
        decision = self._decide_with_context(request.message, history)
        operational_context = await self._call_tools_for_decision(request, decision)
        response_message = await self._generate_response(request, history, decision, operational_context)

        await self.tools_client.create_interaction(
            {
                "channel": request.channel,
                "chatId": request.chatId,
                "phone": request.phone,
                "senderName": request.senderName,
                "message": request.message,
                "responseMessage": response_message,
                "decision": decision.model_dump(),
            }
        )

        return AgentRespondResponse(
            processed=True,
            chatId=request.chatId,
            responseMessage=response_message,
            decision=decision,
            toolCalls=self.tools_client.calls,
        )

    async def _call_tools_for_decision(
        self,
        request: AgentRespondRequest,
        decision: AgentDecision,
    ) -> dict[str, Any]:
        context: dict[str, Any] = {}
        if decision.intent in {"cobranca", "cancelamento", "suporte"}:
            customer = await self.tools_client.get_customer_by_phone(request.phone)
            context["customer"] = customer

        customer_id = self._extract_customer_id(context.get("customer")) or request.phone
        if decision.intent == "cobranca" or decision.nextAction == "send_payment_link":
            context["invoice"] = await self.tools_client.get_latest_invoice(str(customer_id))

        if decision.intent in {"cobranca", "cancelamento", "suporte"}:
            context["ticket"] = await self.tools_client.create_ticket(
                {
                    "chatId": request.chatId,
                    "phone": request.phone,
                    "senderName": request.senderName,
                    "intent": decision.intent,
                    "sentiment": decision.sentiment,
                    "urgency": decision.urgency,
                    "requiresHuman": decision.requiresHuman,
                    "message": request.message,
                }
            )

        if decision.nextAction == "mark_resolved":
            ticket_id = self._extract_ticket_id(context.get("ticket"))
            if ticket_id:
                await self.tools_client.update_ticket_status(str(ticket_id), "resolved")
            else:
                await self.tools_client.process_triage(
                    {
                        "chatId": request.chatId,
                        "message": request.message,
                        "status": "resolved",
                    }
                )

        return context

    async def _generate_response(
        self,
        request: AgentRespondRequest,
        history: list[dict[str, str]],
        decision: AgentDecision,
        operational_context: dict[str, Any],
    ) -> str:
        agno_response = await self._generate_with_agno(request, history, decision, operational_context)
        if agno_response:
            return agno_response
        return self._fallback_response(request, decision, operational_context)

    async def _generate_with_agno(
        self,
        request: AgentRespondRequest,
        history: list[dict[str, str]],
        decision: AgentDecision,
        operational_context: dict[str, Any],
    ) -> str | None:
        if not self.agno_agent:
            return None

        prompt = {
            "request": request.model_dump(),
            "history": history,
            "decision": decision.model_dump(),
            "operationalContext": operational_context,
            "instruction": "Responda somente com a mensagem final ao cliente.",
        }
        try:
            result = self.agno_agent.run(json.dumps(prompt, ensure_ascii=False))
            content = getattr(result, "content", None) or str(result)
            return content.strip() if content else None
        except Exception:
            return None

    def _decide_with_context(self, message: str, history: list[dict[str, str]]) -> AgentDecision:
        text = self._normalize(message)
        previous_user_text = " ".join(
            self._normalize(item["content"]) for item in history if item.get("role") == "user"
        )

        if self._matches(text, ["cancelar", "cancelamento", "muito ruim", "reclamar", "procon"]):
            return AgentDecision(
                intent="cancelamento",
                sentiment="negativo",
                urgency="high",
                nextAction="escalate_human",
                requiresHuman=True,
            )

        if self._matches(text, ["voltou", "resolveu", "resolvido", "funcionou"]):
            return AgentDecision(
                intent="suporte",
                sentiment="positivo",
                urgency="low",
                nextAction="mark_resolved",
                requiresHuman=False,
            )

        if self._matches(text, ["nao voltou", "nao funcionou", "continua", "ainda nao", "sem acesso"]):
            return AgentDecision(
                intent="suporte",
                sentiment="negativo",
                urgency="high",
                nextAction="escalate_human",
                requiresHuman=True,
            )

        if self._is_confirmation(text) and self._matches(previous_user_text, ["fatura", "boleto", "pagamento"]):
            return AgentDecision(
                intent="cobranca",
                sentiment="neutro",
                urgency="medium",
                nextAction="send_payment_link",
                requiresHuman=False,
            )

        if self._matches(text, ["fatura", "boleto", "cobranca", "pagamento", "segunda via", "pix"]):
            return AgentDecision(
                intent="cobranca",
                sentiment="neutro",
                urgency="medium",
                nextAction="offer_payment_link",
                requiresHuman=False,
            )

        if self._matches(text, ["sistema", "abre", "erro", "fora", "indisponivel", "travando", "login"]):
            return AgentDecision(
                intent="suporte",
                sentiment="neutro",
                urgency="medium",
                nextAction="initial_support",
                requiresHuman=False,
            )

        return AgentDecision(
            intent="geral",
            sentiment="neutro",
            urgency="low",
            nextAction="clarify",
            requiresHuman=False,
        )

    def _fallback_response(
        self,
        request: AgentRespondRequest,
        decision: AgentDecision,
        operational_context: dict[str, Any],
    ) -> str:
        name = (request.senderName or "").split(" ")[0] or "Oi"
        invoice = operational_context.get("invoice") or {}
        payment_link = self._extract_payment_link(invoice)

        if decision.nextAction == "send_payment_link":
            if payment_link:
                return f"{name}, pode sim. Segue o link de pagamento: {payment_link}"
            return f"{name}, vou verificar o link de pagamento e te retorno por aqui em seguida."

        if decision.nextAction == "offer_payment_link":
            return (
                f"{name}, encontrei sua solicitacao de fatura. "
                "Voce quer que eu envie o link de pagamento por aqui?"
            )

        if decision.nextAction == "escalate_human":
            return (
                f"{name}, sinto muito por essa experiencia. Vou acionar uma pessoa do nosso time "
                "para acompanhar seu caso com prioridade."
            )

        if decision.nextAction == "initial_support":
            return (
                f"{name}, entendi. Tente atualizar a pagina ou fechar e abrir o sistema novamente. "
                "Se puder, me diga: voltou a funcionar?"
            )

        if decision.nextAction == "mark_resolved":
            return f"{name}, perfeito. Vou marcar o atendimento como resolvido. Obrigado por confirmar."

        return f"{name}, me conta um pouco mais sobre o que voce precisa para eu te ajudar melhor."

    def _extract_customer_id(self, customer: Any) -> str | None:
        if isinstance(customer, dict):
            data = customer.get("data") if isinstance(customer.get("data"), dict) else customer
            value = data.get("id") or data.get("customerId")
            return str(value) if value else None
        return None

    def _extract_ticket_id(self, ticket: Any) -> str | None:
        if isinstance(ticket, dict):
            data = ticket.get("data") if isinstance(ticket.get("data"), dict) else ticket
            value = data.get("id") or data.get("ticketId")
            return str(value) if value else None
        return None

    def _extract_payment_link(self, invoice: Any) -> str | None:
        if isinstance(invoice, dict):
            data = invoice.get("data") if isinstance(invoice.get("data"), dict) else invoice
            value = data.get("paymentLink") or data.get("payment_link") or data.get("link")
            return str(value) if value else None
        return None

    def _normalize(self, value: str) -> str:
        text = value.lower()
        replacements = {"á": "a", "à": "a", "ã": "a", "â": "a", "é": "e", "ê": "e", "í": "i", "ó": "o", "õ": "o", "ô": "o", "ú": "u", "ç": "c"}
        for source, target in replacements.items():
            text = text.replace(source, target)
        return re.sub(r"\s+", " ", text).strip()

    def _matches(self, text: str, terms: list[str]) -> bool:
        return any(term in text for term in terms)

    def _is_confirmation(self, text: str) -> bool:
        return text in {"sim", "quero", "quero sim", "pode", "pode mandar", "manda", "mande", "ok"}
