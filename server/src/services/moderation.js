import OpenAI from 'openai';

let client = null;

// Initialize OpenAI client for Moonshot API
function getClient() {
  if (!client && process.env.MOONSHOT_API_KEY) {
    client = new OpenAI({
      apiKey: process.env.MOONSHOT_API_KEY,
      baseURL: 'https://api.moonshot.cn/v1',
    });
  }
  return client;
}

/**
 * Moderate content using Moonshot Kimi API
 * @param {string} text - The text to moderate
 * @returns {Promise<{approved: boolean, reason?: string}>}
 */
export async function moderateContent(text) {
  const aiClient = getClient();

  // If no API key configured, skip moderation
  if (!aiClient) {
    console.log('⚠️  AI moderation skipped (no API key configured)');
    return { approved: true };
  }

  try {
    const completion = await aiClient.chat.completions.create({
      model: 'kimi-k2-turbo-preview',
      max_tokens: 200,
      messages: [{
        role: 'user',
        content: `请审核以下新年祝福内容是否安全,检测是否包含:
1. 暴力、血腥、恐怖内容
2. 色情、低俗内容
3. 政治敏感、歧视性内容
4. 辱骂、人身攻击
5. 广告、营销信息
6. 其他不当内容

注意:"新年暴富"、"财源滚滚"等是正面祝福,不算暴力内容。

祝福内容: "${text}"

请只回复 "APPROVED" 或 "REJECTED",不要有其他内容。`
      }]
    });

    const result = completion.choices[0].message.content.trim();
    const isApproved = result.toUpperCase() === 'APPROVED';

    console.log(`📝 Moderation result for "${text}": ${result}`);

    return {
      approved: isApproved,
      reason: isApproved ? undefined : 'Content rejected by AI moderation',
    };
  } catch (error) {
    console.error('❌ Moderation API error:', error.message);
    // On API error, approve by default to not block users
    return { approved: true };
  }
}
