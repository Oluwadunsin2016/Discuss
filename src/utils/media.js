export const getAttachmentType = (mimeType = "") => {
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType.startsWith("video/")) return "video";
  return "file";
};

export const formatFileSize = (bytes = 0) => {
  if (!bytes) return "";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** index;
  return `${value.toFixed(value >= 10 || index === 0 ? 0 : 1)} ${units[index]}`;
};

export const fileToAttachment = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve({
        dataUrl: reader.result,
        previewUrl: reader.result,
        name: file.name,
        mimeType: file.type,
        size: file.size,
        type: getAttachmentType(file.type),
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export const attachmentLabel = (message) => {
  if (message?.messageType === "system") {
    const actor = userDisplayName(message?.systemEvent?.actor || message?.sender);
    const target = userDisplayName(message?.systemEvent?.target);
    if (message?.systemEvent?.type === "member_added") return `${actor} added ${target}`;
    if (message?.systemEvent?.type === "member_removed") return `${actor} removed ${target}`;
  }

  const count = message?.attachments?.length || 0;
  if (!count) return message?.content || "No messages yet";
  const firstType = message.attachments[0]?.type;
  const base = firstType === "image" ? "Photo" : firstType === "video" ? "Video" : "File";
  return message.content || `${base}${count > 1 ? ` +${count - 1}` : ""}`;
};

const userDisplayName = (user) =>
  `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || user?.userName || "Someone";

const getFileNameFromUrl = (url = "") => {
  try {
    const pathname = new URL(url).pathname;
    const lastSegment = pathname.split("/").filter(Boolean).pop();
    return lastSegment ? decodeURIComponent(lastSegment) : "attachment";
  } catch {
    return "attachment";
  }
};

export const downloadAttachment = async (attachment) => {
  if (!attachment?.url) return;

  const response = await fetch(attachment.url, { mode: "cors" });
  if (!response.ok) throw new Error("Unable to download attachment");

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = objectUrl;
  link.download = attachment.name || getFileNameFromUrl(attachment.url);
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
};
