import clsx from "clsx";
import styles from "./ChatMessage.module.scss";

export function ChatMessage({ role, text }) {
  const isUser = role === "user";

  return (
    <div className={clsx(styles.row, isUser ? styles.userRow : styles.assistantRow)}>
      <div className={clsx(styles.bubble, isUser ? styles.userBubble : styles.assistantBubble)}>
        {text}
      </div>
    </div>
  );
}
