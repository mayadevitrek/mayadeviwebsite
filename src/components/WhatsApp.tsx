import { MessageCircle } from "lucide-react";
import { whatsAppUrl, greeting } from "../data/inquiry";

export function WhatsApp({
  message = greeting + "\nI’d like some advice on trekking in Nepal.",
  label = "Chat on WhatsApp",
  style = "",
}: {
  message?: string;
  label?: string;
  style?: string;
}) {
  return (
    <a
      href={whatsAppUrl(message)}
      rel="noopener noreferrer"
      target="_blank"
      className={"btn chat " + style}
    >
      <MessageCircle size={19} />
      {label}
    </a>
  );
}
