import { cn } from "@/lib/utils";
import type { Conversation } from "@/lib/supabase";

interface ChatHistoryListProps {
  conversations: Conversation[];
  activeConversation: string | null;
  formatDate: (value: string) => string;
  onSelectConversation: (conversationId: string) => void;
  emptyLabel?: string;
  className?: string;
}

const ChatHistoryList = ({
  conversations,
  activeConversation,
  formatDate,
  onSelectConversation,
  emptyLabel,
  className,
}: ChatHistoryListProps) => {
  return (
    <div className={cn("space-y-3", className)}>
      {conversations.length > 0 ? (
        conversations.map((conversation) => {
          const isActive = conversation.id === activeConversation;
          return (
            <button
              key={conversation.id}
              type="button"
              onClick={() => onSelectConversation(conversation.id)}
              className={cn(
                "w-full rounded-2xl border px-4 py-3 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D4A017]",
                isActive
                  ? "border-[#D4A017] bg-[#1B4332]/40 shadow-lg"
                  : "border-transparent bg-[#0B1221]/60 hover:border-[#2D6A4F]/60",
              )}
            >
              <p className="text-sm font-semibold text-[#F8F9FA]">
                {conversation.titulo || "Nova conversa"}
              </p>
              <p className="text-[11px] text-[#F8F9FA]/60 mt-1">
                {formatDate(conversation.created_at)}
              </p>
            </button>
          );
        })
      ) : (
        <p className="text-xs text-[#F8F9FA]/60">
          {emptyLabel ?? "Nenhuma conversa registrada ainda."}
        </p>
      )}
    </div>
  );
};

export default ChatHistoryList;