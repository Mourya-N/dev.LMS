export const limitTo250Words = (text) => {
  if (!text) return "";
  const words = text.trim().split(/\s+/);
  if (words.length > 250) {
    return words.slice(0, 250).join(" ") + "...";
  }
  return text;
};

export const getWordCount = (text) => {
  if (!text) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
};
