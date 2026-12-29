const EMOJI =
  /^(?:\p{Regional_Indicator}{2}|\p{Extended_Pictographic}[\p{Emoji_Modifier}\ufe0f]*(?:\u200d\p{Extended_Pictographic}[\p{Emoji_Modifier}\ufe0f]*)*|\s){1,5}$/u

/** A message of a few emoji and nothing else. */
export const isEmojiOnly = (text: string) => !!text.trim() && EMOJI.test(text)
