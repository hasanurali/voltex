export const parsePostContent = (rawContent?: string) => {

    const originalContent = rawContent?.trim() ?? '';

    const hashtags = [...new Set(
        Array.from(originalContent.matchAll(/(?:^|[^\p{L}\p{N}_])#([\p{L}\p{N}_]+)/gu), ([, hashtag]) => hashtag.toLowerCase())
    )];

    const content = originalContent
        .replace(/(^|[^\p{L}\p{N}_])#[\p{L}\p{N}_]+/gu, '$1')
        .replace(/[ \t]{2,}/g, ' ')
        .replace(/ *\n */g, '\n')
        .trim();

    return {
        content,
        hashtags
    };
};