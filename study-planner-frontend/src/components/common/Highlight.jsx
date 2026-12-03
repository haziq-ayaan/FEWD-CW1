// Wraps the parts of `text` that match the search words in <mark>, so users can
// see WHY a task matched their search. React escapes the text, so this is safe
// from script injection (unlike dangerouslySetInnerHTML - Lecture 9).

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export default function Highlight({ text = "", search = "" }) {
  const words = search.trim().split(/\s+/).filter(Boolean).map(escapeRegExp);
  if (words.length === 0 || !text) return text;

  // The capturing group keeps the matched words in the split result
  const parts = text.split(new RegExp(`(${words.join("|")})`, "gi"));
  return parts.map((part, i) =>
    // Odd indexes are the matches
    i % 2 === 1 ? <mark key={i}>{part}</mark> : part
  );
}
