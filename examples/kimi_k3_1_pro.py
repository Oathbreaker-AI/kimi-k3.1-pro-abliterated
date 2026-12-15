import os
from openai import OpenAI

client = OpenAI(
    base_url="https://oathbreaker.ai/v1",
    api_key=os.environ["OATHBREAKER_API_KEY"],
    timeout=650.0,
    max_retries=0,
)

response = client.chat.completions.create(
    model="oathbreaker-kimi-k3.1-pro",
    messages=[{"role": "user", "content": "Suggest three tests for a CSV import tool."}],
    max_tokens=2048,
)
print(response.choices[0].message.content)
print(response.usage)
