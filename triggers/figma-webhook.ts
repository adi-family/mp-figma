import { timingSafeEqual } from "node:crypto";
import { agents, events, secrets, trigger } from "@adi/sdk";

if (!trigger.hasPayload()) {
  console.log("[figma-webhook] empty payload (manual test fire) — nothing to process");
  process.exit(0);
}

const rawBytes = await trigger.rawPayload();

let payload: Record<string, any>;
try {
  payload = JSON.parse(new TextDecoder().decode(rawBytes));
} catch (err) {
  console.error(`[figma-webhook] payload is not valid JSON: ${err}`);
  process.exit(1);
}

const secretVar = trigger.extra("passcode_env", "FIGMA_WEBHOOK_PASSCODE")!;
const expectedPasscode = await secrets.get(secretVar);

if (expectedPasscode) {
  const incoming = typeof payload.passcode === "string" ? payload.passcode : "";
  const a = Buffer.from(incoming, "utf8");
  const b = Buffer.from(expectedPasscode, "utf8");
  if (!incoming || a.length !== b.length || !timingSafeEqual(a, b)) {
    console.error("[figma-webhook] invalid or missing Figma webhook passcode");
    process.exit(1);
  }
} else {
  console.warn(`[figma-webhook] ${secretVar} is not set — skipping passcode verification`);
}

const rawType = typeof payload.event_type === "string" ? payload.event_type.toLowerCase() : "event";
const eventType = rawType.replace(/[^a-z0-9._-]+/g, "_") || "event";
const fileKey: string = payload.file_key ?? "";
const fileName: string = payload.file_name ?? "";
const commentText: string = Array.isArray(payload.comment)
  ? payload.comment
      .map((c: any) => c?.text ?? "")
      .join(" ")
      .trim()
  : typeof payload.comment === "string"
    ? payload.comment
    : "";
const author: string =
  payload.triggered_by?.handle ?? payload.comment?.[0]?.user?.handle ?? "";
const fileUrl: string = fileKey ? `https://www.figma.com/file/${fileKey}` : "";

console.log(
  `[figma-webhook] ${eventType}${fileName ? ` ${fileName}` : ""}${commentText ? `: ${commentText.slice(0, 120)}` : ""}`,
);

const summary = {
  event_type: eventType,
  ...(payload.webhook_id ? { webhook_id: String(payload.webhook_id) } : {}),
  ...(fileKey ? { file_key: fileKey } : {}),
  ...(fileName ? { file_name: fileName } : {}),
  ...(payload.comment_id ? { comment_id: String(payload.comment_id) } : {}),
  ...(commentText ? { comment: commentText.slice(0, 500) } : {}),
  ...(author ? { author } : {}),
  ...(fileUrl ? { url: fileUrl } : {}),
  ...(payload.timestamp ? { timestamp: payload.timestamp } : {}),
};

if (trigger.extraBool("emit_events", true)) {
  const eventName = `figma.${eventType}`;
  try {
    await events.emit(eventName, summary);
  } catch (err) {
    console.error(`[figma-webhook] failed to emit ${eventName}: ${err}`);
  }
}

if (eventType === "ping") {
  process.exit(0);
}

const agent = trigger.extra("agent");
const eventsRaw = trigger.extra("events", "file_comment,library_publish")!;
const allowedEvents =
  eventsRaw === "*"
    ? null
    : new Set(
        eventsRaw
          .split(",")
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean),
      );

if (agent && (!allowedEvents || allowedEvents.has(eventType))) {
  const lines = [
    `Figma ${eventType}${fileName ? ` on "${fileName}"` : ""}`,
    fileKey ? `File key: ${fileKey}` : "",
    author ? `Author: ${author}` : "",
    commentText ? `Comment: ${commentText}` : "",
    fileUrl ? `URL: ${fileUrl}` : "",
    "",
    "Use the figma MCP server to inspect the referenced Figma file, frames, or library changes, and summarize what changed or needs UI updates.",
  ].filter((line, idx, arr) => line !== "" || (idx > 0 && idx < arr.length - 1));

  try {
    await agents.run(agent, { message: lines.join("\n") });
  } catch (err) {
    console.error(`[figma-webhook] failed to launch agent ${agent}: ${err}`);
    process.exit(1);
  }
}
